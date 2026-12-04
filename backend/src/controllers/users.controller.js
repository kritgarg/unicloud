import * as usersService from "../services/users.service.js";

export async function checkUsername(req, res, next) {
  try {
    const { username } = req.query;
    const result = await usersService.checkUsernameAvailability(username);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getUsers(_req, res, next) {
  try {
    const users = await usersService.listUsers();
    res.json({ count: users.length, users });
  } catch (err) {
    next(err);
  }
}

export async function postOnboardUser(req, res, next) {
  try {
    const { email, name, linuxUsername, sshPublicKey, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: "email is required" });
    }
    const result = await usersService.onboardUser({
      email,
      name,
      linuxUsername,
      sshPublicKey,
      role,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}
