const userServices = require("../service/userServices");

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userServices.getAllUsers();
    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userServices.getUserById(req.params.id);
    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

const getUserRequests = async (req, res, next) => {
  try {
    const requests = await userServices.getUserRequests(req.params.id);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const deletedRequests = await userServices.deleteUser(req.params.id);
    res.status(200).json({
      success: true,
      message: "User and their requests deleted successfully",
      deletedRequests
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, getUserRequests, deleteUser };
