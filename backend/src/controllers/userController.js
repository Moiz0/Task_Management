const User = require("../models/userModel");

exports.getCompanyUsers = async (req, res) => {
  try {
    const users = await User.find({ company: req.user.companyId })
      .select("-password")
      .lean();

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
