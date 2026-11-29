const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    //optional: the app identifies accounts by username (name), not email
    email: { type: String, unique: true, sparse: true },
    role: {
      type: String,
      required: true,
      enum: ["user", "admin"],
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    gender: {
      type: String,
      required: true,
      enum: ["male", "female"],
    },
    addresses: [
      {
        title: { type: String, required: true }, // "Home", "Work"
        street: { type: String, required: true },
        city: { type: String, required: true },
        area: { type: String },
        building: { type: String },
        floor: { type: String },
        apartment: { type: String },
        notes: { type: String }, // optional instructions
        isDefault:{type:Boolean}
      },
    ],
    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

//never serialize the password hash (or __v) - covers every response path,
//including User.create()/findByIdAndUpdate() results that bypass query select
userSchema.set("toJSON", {
  versionKey: false,
  transform(doc, ret) {
    delete ret.password;
    return ret;
  },
});

userSchema.pre("save", async function () {
  if (this.isModified("password"))
    this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.isCorrectPassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
