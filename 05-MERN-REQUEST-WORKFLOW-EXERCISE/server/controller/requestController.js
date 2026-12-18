const requestServices = require("../service/requestServices");
const { asyncRoute } = require("../utils/httpError");

function success(res, status, message, data, count) {
  const body = { success: true, message, data };
  if (count !== undefined) body.count = count;
  res.status(status).json(body);
}

const createDraft = asyncRoute(async (req, res) => {
  const request = await requestServices.createDraft(req.body, req.user._id);
  success(res, 201, "Draft created successfully", request);
});

const listMine = asyncRoute(async (req, res) => {
  const requests = await requestServices.listMine(req.user._id);
  success(res, 200, "Requests fetched successfully", requests, requests.length);
});

const listAll = asyncRoute(async (req, res) => {
  const requests = await requestServices.listAll();
  success(res, 200, "Requests fetched successfully", requests, requests.length);
});

const getOne = asyncRoute(async (req, res) => {
  const request = await requestServices.getOne(req.params.id, req.user);
  success(res, 200, "Request fetched successfully", request);
});

const editDraft = asyncRoute(async (req, res) => {
  const request = await requestServices.editDraft(
    req.params.id,
    req.user,
    req.body,
  );
  success(res, 200, "Draft updated successfully", request);
});

const submitDraft = asyncRoute(async (req, res) => {
  const request = await requestServices.submitDraft(req.params.id, req.user);
  success(res, 200, "Request submitted successfully", request);
});

const discardDraft = asyncRoute(async (req, res) => {
  const request = await requestServices.discardDraft(req.params.id, req.user);
  success(res, 200, "Draft discarded successfully", request);
});

const cancelPending = asyncRoute(async (req, res) => {
  const request = await requestServices.cancelPending(req.params.id, req.user);
  success(res, 200, "Request cancelled successfully", request);
});

const decidePending = asyncRoute(async (req, res) => {
  const request = await requestServices.decidePending(
    req.params.id,
    req.user,
    req.body,
  );
  success(
    res,
    200,
    request.status === "APPROVED"
      ? "Request approved successfully"
      : "Request rejected successfully",
    request,
  );
});

module.exports = {
  createDraft,
  listMine,
  listAll,
  getOne,
  editDraft,
  submitDraft,
  discardDraft,
  cancelPending,
  decidePending,
};
