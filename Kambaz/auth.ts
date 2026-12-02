export const isFaculty = (user) => user?.role === "FACULTY" || user?.role === "ADMIN";

export const requireUser = (req, res) => {
  if (!req.session["currentUser"]) {
    res.sendStatus(401);
    return false;
  }
  return true;
};

export const requireFaculty = (req, res) => {
  if (!requireUser(req, res)) return false;
  if (!isFaculty(req.session["currentUser"])) {
    res.sendStatus(403);
    return false;
  }
  return true;
};
