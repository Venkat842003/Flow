import { useEffect, useState } from "react";
import getIssues from "../hooks/getIssues";
import Button from "../components/Button";
import { useNavigate, useOutletContext } from "react-router-dom";
import Loading from "../components/Loading";
import useDebounce from "../hooks/useDebounce";
import getSteps from "../hooks/getSteps";
import { Eye, EyeOff, Network, Trash, SquarePen, X } from "lucide-react";
import { SlOptionsVertical } from "react-icons/sl";
import deleteIssue from "../api/deleteIssues";
import LoadingOverlay from "../components/LoadingOverlay";
import updateIssue from "../api/updateIssue";
import updateIssuestatus from "../api/updateIssueStatus";

function Issues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [steps, setSteps] = useState([]);
  const [optionsOpen, setOptionsOpen] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIssueId, setEditingIssueId] = useState(null);

  const { searchIssue } = useOutletContext();

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchIssues() {
      setLoading(true);
      const data = await getIssues();
      setIssues(data);
      const savedHistory = localStorage.getItem("step-editor-history");
      const parsedHistory = savedHistory ? JSON.parse(savedHistory) : null;
      if (parsedHistory) {
        const issueId = parsedHistory.issueId;
        setOptionsOpen(issueId);
        const stepsData = await getSteps(issueId);
        setSteps(stepsData);
      }

      setLoading(false);
    }
    fetchIssues();
  }, []);
  const debouncedSearch = useDebounce(searchIssue);
  const filteredIssues = issues.filter((issue) =>
    issue.description.toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  async function handleDeleteIssue(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this issue, This will delete all the steps associated with this step",
    );
    if (!confirmed) return;
    setDeleteLoading(true);

    try {
      await deleteIssue(id);

      setIssues((prev) => prev.filter((issue) => issue.id !== id));
      alert("Issue deleted succesfully");
    } catch (err) {
      console.error(err);
      alert("Failed to delete issue");
    } finally {
      setDeleteLoading(false);
    }
  }

  const savedHistory = localStorage.getItem("step-editor-history");
  const parsedHistory = savedHistory ? JSON.parse(savedHistory) : null;

  const currentEditingIssue = parsedHistory ? parsedHistory.issueId : null;

  const hasChanges =
    parsedHistory &&
    JSON.stringify(parsedHistory.steps) !== JSON.stringify(steps);

  function handleFlowEdit(id) {
    localStorage.removeItem("step-editor-history");
    navigate(`/admin/issues/${id}/floweditor`);
  }

  function handleContinueFlowEditing(id) {
    navigate(`/admin/issues/${id}/floweditor`);
  }
  const editingIssue = issues.find((issue) => issue.id === editingIssueId);

  async function handleSave() {
    try {
      await updateIssue(editingIssueId, editingIssue.description);
      alert("Issue updated successfully");
      setModalOpen(false);
      setEditingIssueId(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update issues");
    }
  }

  async function handleUpdateIssueStatus(id, activeStatus) {
    const confirmed = window.confirm(
      `Are you sure you want to set this Issue to ${activeStatus ? "inactive" : "active"} status`,
    );
    if (!confirmed) {
      return;
    }
    try {
      setUpdateLoading(true);
      await updateIssuestatus(id, !activeStatus);

      setIssues((prev) =>
        prev.map((issue) =>
          issue.id === id ? { ...issue, is_active: !activeStatus } : issue,
        ),
      );
      setUpdateLoading(false);

      alert("Issue status updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update issue status");
    }
  }

  if (loading) return <Loading />;
  if(updateLoading) return <LoadingOverlay>Updating Active Status...</LoadingOverlay>
  return (
    <div className="flex flex-col gap-6 relative">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Issue/Guide list</h1>
      </div>
      <div className="flex flex-col  border border-neutral-600 min-h-screen rounded-sm ">
        {filteredIssues.map((issue, index) => (
          <div
            className={`flex gap-4 text-lg justify-between pb-3 border-b border-neutral-600  ${index % 2 === 0 ? "bg-neutral-800" : "bg-neutral-700"} items-center p-3 rounded-sm relative`}
            key={issue.id}
          >
            <div className="flex items-center gap-4">
              <h1>{issue.description} </h1>{" "}
              <button
                onClick={() => {
                  setModalOpen(true);
                  setEditingIssueId(issue.id);
                }}
                className=" cursor-pointer"
              >
                <SquarePen size={20} />
              </button>
            </div>
            <div className="flex items-center gap-3 ">
              {optionsOpen === issue.id && (
                <div className=" flex gap-3 ">
                  {currentEditingIssue === issue.id && hasChanges ? (
                    <Button
                      color={index % 2 === 0 ? "primary" : "secondary"}
                      onClick={() => handleContinueFlowEditing(issue.id)}
                    >
                      Continue Editing
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleFlowEdit(issue.id)}
                      color={index % 2 === 0 ? "primary" : "secondary"}
                      hoverColor="hover:bg-sky-600"
                    >
                      <Network size={16} /> Edit Flow
                    </Button>
                  )}
                  <Button
                    color={index % 2 === 0 ? "primary" : "secondary"}
                    hoverColor="hover:bg-red-600"
                    onClick={() => handleDeleteIssue(issue.id)}
                  >
                    <Trash size={16} />
                  </Button>

                  <Button
                    color={index % 2 === 0 ? "primary" : "secondary"}
                    onClick={() =>
                      handleUpdateIssueStatus(issue.id, issue.is_active)
                    }
                  >
                    {issue.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                  </Button>
                </div>
              )}
              <button
                className="cursor-pointer"
                onClick={() => {
                  setOptionsOpen((prev) =>
                    prev ? (prev === issue.id ? null : issue.id) : issue.id,
                  );
                }}
              >
                <SlOptionsVertical />
              </button>
            </div>
          </div>
        ))}

        {modalOpen && (
          <div className="fixed inset-0 bg-black/50 z-40">
            <div className=" fixed flex flex-col gap-3 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-neutral-800 border border-neutral-600 rounded max-w-1/2 w-full p-2 z-40 ">
              <div className="flex justify-between">
                <h1>Set Issue/Guide Name</h1>
                <button
                  onClick={() => {
                    setModalOpen(false);
                    setEditingIssueId(null);
                  }}
                  className="cursor-pointer"
                >
                  <X />
                </button>
              </div>
              <input
                type="text"
                value={editingIssue?.description}
                className="border border-neutral-600 rounded-sm p-2 w-full"
                onChange={(e) =>
                  setIssues((prev) =>
                    prev.map((issue) =>
                      issue.id === editingIssue.id
                        ? { ...issue, description: e.target.value }
                        : issue,
                    ),
                  )
                }
              />
              <div className="flex justify-center">
                <Button onClick={handleSave}>save</Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {deleteLoading && <LoadingOverlay>Deleting...</LoadingOverlay>}
    </div>
  );
}

export default Issues;
