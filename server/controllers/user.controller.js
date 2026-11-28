const User = require('../models/user.model');

exports.getAllUsers =  async (req, res) => {
  try{
  const myUsers = await User.find();
  res.status(200).json({message:'users list',data:myUsers});}
  catch(e){
    res.status(500).json({error: e.message})
  }
}
exports.createUser = (role)=>{return async (req, res, next) => {
    const {name, email, password, gender} = req.body;
    try {
      if (typeof name !== "string" || name.trim() === "")
        return res.status(400).json({ error: "Name is required" });
      if (typeof password !== "string" || password.length < 8)
        return res.status(400).json({ error: "Password must be at least 8 characters" });
      const existing = await User.findOne({ name });
      if (existing)
        return res.status(409).json({ error: "Name already taken" });
      const myUser = await User.create({name, email, password, role, gender});
      res.status(201).json({message:'user created',data:myUser});
    } catch (e) {
      next(e);
    }
}}

// user.controller.js additions
const ADDRESS_FIELDS = [
  "title",
  "street",
  "city",
  "area",
  "building",
  "floor",
  "apartment",
  "notes",
  "isDefault",
];

exports.addAddress = async (req, res) => {
  try {
    const { title, street, city, area, building, floor, apartment, notes, isDefault } = req.body;
    const user = await User.findById(req.user._id);
    if (isDefault) user.addresses.forEach(a => a.isDefault = false);
    user.addresses.push({ title, street, city, area, building, floor, apartment, notes, isDefault });
    await user.save();
    res.status(201).json({ message: "Address added", data: user.addresses });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    const address = user.addresses.id(addressId);
    if (!address) return res.status(404).json({ error: "Address not found" });
    const updates = {};
    for (const key of ADDRESS_FIELDS)
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    Object.assign(address, updates);
    if (updates.isDefault)
      user.addresses.forEach((a) => {
        if (!a._id.equals(address._id)) a.isDefault = false;
      });
    await user.save();
    res.status(200).json({ message: "Address updated", data: address });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    const address = user.addresses.id(addressId);
    if (!address) return res.status(404).json({ error: "Address not found" });
    address.deleteOne();
    await user.save();
    res.status(200).json({ message: "Address removed", data: user.addresses });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.setDefaultAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    const target = user.addresses.id(addressId);
    if (!target) return res.status(404).json({ error: "Address not found" });
    user.addresses.forEach(a => a.isDefault = false);
    target.isDefault = true;
    await user.save();
    res.status(200).json({ message: "Default address set", data: user.addresses });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getMe = async (req, res) => {
  res.status(200).json({ message: 'Current user', data: req.user });
};

//fetch the logged-in user's saved addresses (the auth middleware
//already loads the full user document onto req.user)
exports.getMyAddresses = async (req, res) => {
  res.status(200).json({ message: 'My addresses', data: req.user.addresses });
};

//admin block/unblock toggle (isBlocked is enforced by preventBlocked on orders)
exports.setUserBlocked = async (req, res) => {
  try {
    const { isBlocked } = req.body;
    const myUser = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: !!isBlocked },
      { new: true },
    );
    if (!myUser) return res.status(404).json({ error: 'User not found' });
    res.status(200).json({
      message: isBlocked ? 'User blocked' : 'User unblocked',
      data: myUser,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
