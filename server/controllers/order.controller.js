const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const mongoose = require("mongoose");
const Product = require("../models/product.model");
const ORDER_STATUSES = [
  "pending",
  "in progress",
  "shipped",
  "received",
  "canceled by user",
  "canceled by admin",
  "rejected",
  "refunded",
];
const TERMINAL_STATUSES = [
  "canceled by user",
  "canceled by admin",
  "rejected",
  "refunded",
];
exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ user: userId })
      .populate("items.product")
      .session(session);

    const orderProducts = [];

    let totalPrice = 0;
    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ error: "Cart is empty" });
    }
    if (cart.items.some((item) => item.isPriceChanged)) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(409)
        .json({ error: "Confirm the price-changed items in your cart first" });
    }
    const { addressId } = req.body;
    const saved = req.user.addresses.id(addressId);
    if (!saved) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: "Invalid addressId" });
    }
    const address = saved.toObject();
    delete address._id;
    for (let item of cart.items) {
      if (!item.product || item.product.isDeleted || !item.product.isActive) {
        const err = new Error(
          "Cart contains an unavailable product: " + item.product?._id,
        );
        err.status = 409;
        throw err;
      }
      const productId = item.product._id;
      const quantity = item.quantity;
      const priceAtOrderTime = item.product.price;

      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true, session },
      );
      if (!product) {
        const err = new Error("Product not found or out of stock");
        err.status = 409;
        throw err;
      }

      orderProducts.push({
        productId: productId,
        quantity: quantity,
        priceAtOrderTime: priceAtOrderTime,
      });
      totalPrice += item.product.price * item.quantity;
    }
    const newOrder = await Order.create(
      [
        {
          user: userId,
          products: orderProducts,
          totalPrice,
          address,
          status: "pending",
        },
      ],
      { session },
    );
    cart.items = [];
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();
    res.status(201).json({ message: "Order created", data: newOrder[0] });
  } catch (e) {
    await session.abortTransaction();
    session.endSession();
    res.status(e.status || 500).json({ error: e.message });
  }
};
exports.cancelOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const orderId = req.body.id;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (order.user.toString() !== userId.toString())
      return res.status(403).json({ error: "Not authorized to cancel this order" });
    if (!["pending", "in progress"].includes(order.status))
      return res.status(409).json({ error: "Cannot cancel order once shipped" });

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const updated = await Order.findOneAndUpdate(
        { _id: orderId, status: { $in: ["pending", "in progress"] } },
        { status: "canceled by user" },
        { new: true, session },
      );
      if (!updated) {
        await session.abortTransaction();
        session.endSession();
        return res.status(409).json({ error: "Cannot cancel order once shipped" });
      }
      for (const item of order.products) {
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: item.quantity } },
          { session },
        );
      }
      await session.commitTransaction();
      session.endSession();
      res.status(200).json({ message: "Order cancelled", data: updated });
    } catch (e) {
      await session.abortTransaction();
      session.endSession();
      throw e;
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
//shared response for a lost atomic race: 409 if the order still exists, else 404
async function respondStatusRace(res, orderId) {
  const exists = await Order.exists({ _id: orderId });
  if (exists) {
    return res.status(409).json({ error: "Order status changed, reload and try again" });
  }
  return res.status(404).json({ error: "Order not found" });
}
exports.updateOrderStatus = async (req, res) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status))
      return res.status(400).json({ error: "Invalid status" });
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const wasTerminal = TERMINAL_STATUSES.includes(order.status);
    const willBeTerminal = TERMINAL_STATUSES.includes(status);
    if (wasTerminal && !willBeTerminal)
      return res.status(409).json({ error: "Cannot reopen a finalized order" });

    const restoresStock =
      !wasTerminal &&
      willBeTerminal &&
      ["pending", "in progress"].includes(order.status);

    if (restoresStock) {
      //claim the transition atomically first; stock restore happens exactly
      //once, inside the same transaction, and only when the claim matched
      const session = await mongoose.startSession();
      session.startTransaction();
      try {
        const updated = await Order.findOneAndUpdate(
          { _id: orderId, status: order.status },
          { status },
          { new: true, session },
        );
        if (!updated) {
          await session.abortTransaction();
          session.endSession();
          return await respondStatusRace(res, orderId);
        }
        for (const item of updated.products) {
          await Product.findByIdAndUpdate(
            item.productId,
            { $inc: { stock: item.quantity } },
            { session },
          );
        }
        await session.commitTransaction();
        session.endSession();
        return res.status(200).json({ message: "Status updated", data: updated.status });
      } catch (e) {
        await session.abortTransaction();
        session.endSession();
        throw e;
      }
    }

    //no stock involved: one atomic status update, filtered on the read status
    const updated = await Order.findOneAndUpdate(
      { _id: orderId, status: order.status },
      { status },
      { new: true },
    );
    if (!updated) return await respondStatusRace(res, orderId);
    return res.status(200).json({ message: "Status updated", data: updated.status });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
exports.getAllOrdersHistory = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "-password")
      .populate("products.productId", "name slug");
    res.status(200).json({ message: "All orders", data: orders });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
exports.getUserOrdersHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ user: userId })
      .populate("user", "-password")
      .populate("products.productId", "name slug");
    res.status(200).json({ message: "All user orders", data: orders });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
