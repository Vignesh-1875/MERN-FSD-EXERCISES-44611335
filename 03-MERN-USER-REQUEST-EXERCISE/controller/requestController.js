const requestServices = require("../service/requestServices");

const createRequest = async (req, res, next) => {
  try {
    const request = await requestServices.createRequest(req.user._id, req.body);
    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getMyRequests(req.user._id);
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

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getAllRequests();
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

const getRequestById = async (req, res, next) => {
  try {
    const request = await requestServices.getRequestById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    const request = await requestServices.updateRequest(
      req.params.id,
      req.user,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await requestServices.cancelRequest(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const request = await requestServices.decideRequest(
      req.params.id,
      req.user,
      req.body
    );
    res.status(200).json({
      success: true,
      message: request.status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest
};
