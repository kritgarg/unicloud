import * as accessService from "../services/access.service.js";

export async function getNodes(_req, res, next) {
  try {
    const nodes = await accessService.listNodes();
    res.json({ count: nodes.length, nodes });
  } catch (err) {
    next(err);
  }
}

export async function getAccessRequests(req, res, next) {
  try {
    const { status } = req.query;
    const requests = await accessService.listAccessRequests(status);
    res.json({ count: requests.length, requests });
  } catch (err) {
    next(err);
  }
}

export async function postAccessRequest(req, res, next) {
  try {
    const { userId, nodeId, reason } = req.body;
    if (!userId || !nodeId) {
      return res.status(400).json({ error: "userId and nodeId are required" });
    }
    const request = await accessService.createAccessRequest({
      userId,
      nodeId,
      reason,
    });
    res.status(201).json({ request });
  } catch (err) {
    next(err);
  }
}

export async function patchAccessDecision(req, res, next) {
  try {
    const { id } = req.params;
    const { decision, approvedBy } = req.body;
    const request = await accessService.decideAccessRequest({
      requestId: id,
      decision,
      approvedBy,
    });
    res.json({ request });
  } catch (err) {
    next(err);
  }
}
