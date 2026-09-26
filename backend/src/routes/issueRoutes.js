const {
  getIssues,
  createIssue,
  deleteIssue,
  updateIssue,
  updateIssueStatus,
} = require("../controllers/issueController");
const express = require("express");

const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");

router.get("/", getIssues);
router.post("/", authenticateUser, createIssue);
router.delete("/:issueId", authenticateUser, deleteIssue);
router.put("/:issueId", authenticateUser, updateIssue);
router.put("/:issueId/status", authenticateUser, updateIssueStatus);

module.exports = router;
