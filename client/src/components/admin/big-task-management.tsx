import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { BigTask } from "@shared/schema"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"
import { Trash2, Edit, Plus, Eye, CheckCircle, XCircle, Clock } from "lucide-react"

interface BigTaskSubmissionWithDetails {
  id: number
  userId: number
  taskId: number
  proofData: string
  proofType: string
  status: string
  reviewNotes: string | null
  createdAt: string
  reviewedAt: string | null
  task: {
    id: number
    title: string
    description: string
    icon: string
    rewardPoints: number
    rewardCurrency: string | null
    rewardCurrencyAmount: number
  }
  user: {
    id: number
    username: string
    firstName: string
    lastName: string | null
    telegramId: string
  }
}

export function BigTaskManagement() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [showTaskDialog, setShowTaskDialog] = useState(false)
  const [showSubmissionsDialog, setShowSubmissionsDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [showProofDialog, setShowProofDialog] = useState(false)
  const [editingTask, setEditingTask] = useState<BigTask | null>(null)
  const [selectedSubmission, setSelectedSubmission] = useState<BigTaskSubmissionWithDetails | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [submissionFilter, setSubmissionFilter] = useState("pending")
  
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    instructions: "",
    icon: "ClipboardCheck",
    iconUrl: "",
    taskUrl: "",
    rewardPoints: 0,
    rewardCurrency: "",
    rewardCurrencyAmount: 0,
    proofType: "screenshot",
    proofLabel: "Upload Screenshot",
    isActive: true,
    displayOrder: 0,
    maxSubmissionsPerUser: 1
  })

  const { data: tasksData, isLoading } = useQuery<{ tasks: BigTask[] }>({
    queryKey: ["/api/admin/big-tasks"],
    queryFn: () => apiRequest("GET", "/api/admin/big-tasks")
  })

  const { data: submissionsData, refetch: refetchSubmissions } = useQuery<{ submissions: BigTaskSubmissionWithDetails[] }>({
    queryKey: ["/api/admin/big-task-submissions", submissionFilter],
    queryFn: () => apiRequest("GET", `/api/admin/big-task-submissions?status=${submissionFilter}`)
  })

  const createTaskMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/big-tasks", data),
    onSuccess: () => {
      toast("Task created successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/big-tasks"] })
      setShowTaskDialog(false)
      resetForm()
    },
    onError: (error: any) => {
      toast(error.message || "Failed to create task", "error")
    }
  })

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      apiRequest("PUT", `/api/admin/big-tasks/${id}`, data),
    onSuccess: () => {
      toast("Task updated successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/big-tasks"] })
      setShowTaskDialog(false)
      setEditingTask(null)
      resetForm()
    },
    onError: (error: any) => {
      toast(error.message || "Failed to update task", "error")
    }
  })

  const deleteTaskMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/big-tasks/${id}`),
    onSuccess: () => {
      toast("Task deleted successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/big-tasks"] })
    },
    onError: (error: any) => {
      toast(error.message || "Failed to delete task", "error")
    }
  })

  const approveSubmissionMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/big-task-submissions/${id}/approve`, {}),
    onSuccess: () => {
      toast("Submission approved and rewards sent!")
      refetchSubmissions()
      queryClient.invalidateQueries({ queryKey: ["/api/admin/big-task-submissions"] })
    },
    onError: (error: any) => {
      toast(error.message || "Failed to approve submission", "error")
    }
  })

  const rejectSubmissionMutation = useMutation({
    mutationFn: ({ id, reviewNotes }: { id: number; reviewNotes: string }) => 
      apiRequest("POST", `/api/admin/big-task-submissions/${id}/reject`, { reviewNotes }),
    onSuccess: () => {
      toast("Submission rejected!")
      refetchSubmissions()
      queryClient.invalidateQueries({ queryKey: ["/api/admin/big-task-submissions"] })
      setShowRejectDialog(false)
      setRejectReason("")
      setSelectedSubmission(null)
    },
    onError: (error: any) => {
      toast(error.message || "Failed to reject submission", "error")
    }
  })

  const resetForm = () => {
    setTaskForm({
      title: "",
      description: "",
      instructions: "",
      icon: "ClipboardCheck",
      iconUrl: "",
      taskUrl: "",
      rewardPoints: 0,
      rewardCurrency: "",
      rewardCurrencyAmount: 0,
      proofType: "screenshot",
      proofLabel: "Upload Screenshot",
      isActive: true,
      displayOrder: 0,
      maxSubmissionsPerUser: 1
    })
  }

  const handleEditTask = (task: BigTask) => {
    setEditingTask(task)
    setTaskForm({
      title: task.title,
      description: task.description,
      instructions: task.instructions || "",
      icon: task.icon,
      iconUrl: task.iconUrl || "",
      taskUrl: task.taskUrl || "",
      rewardPoints: task.rewardPoints,
      rewardCurrency: task.rewardCurrency || "",
      rewardCurrencyAmount: task.rewardCurrencyAmount,
      proofType: task.proofType,
      proofLabel: task.proofLabel,
      isActive: task.isActive,
      displayOrder: task.displayOrder,
      maxSubmissionsPerUser: task.maxSubmissionsPerUser
    })
    setShowTaskDialog(true)
  }

  const handleSubmit = () => {
    const data = {
      ...taskForm,
      rewardCurrency: taskForm.rewardCurrency || null
    }
    
    if (editingTask) {
      updateTaskMutation.mutate({ id: editingTask.id, data })
    } else {
      createTaskMutation.mutate(data)
    }
  }

  const handleReject = () => {
    if (selectedSubmission && rejectReason.trim()) {
      rejectSubmissionMutation.mutate({ 
        id: selectedSubmission.id, 
        reviewNotes: rejectReason 
      })
    }
  }

  const tasks = tasksData?.tasks || []
  const submissions = submissionsData?.submissions || []

  const pendingCount = submissions.filter(s => s.status === "pending").length

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">Big Task Management</h2>
          <p className="text-gray-600 text-sm">Create and manage tasks with proof submission</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button 
            onClick={() => setShowSubmissionsDialog(true)}
            variant="outline"
            className="relative flex-1 md:flex-none"
          >
            <Eye className="w-4 h-4 mr-2" />
            Submissions
            {pendingCount > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white px-2 py-0.5 text-xs">
                {pendingCount}
              </Badge>
            )}
          </Button>
          <Button onClick={() => {
            setEditingTask(null)
            resetForm()
            setShowTaskDialog(true)
          }} className="flex-1 md:flex-none">
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">No big tasks created yet</p>
            <p className="text-sm text-gray-400 mt-2">Create your first task to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {tasks.map((task) => (
            <Card key={task.id} className={!task.isActive ? "opacity-60" : ""}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg">{task.title}</h3>
                      <Badge variant={task.isActive ? "default" : "secondary"}>
                        {task.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{task.description}</p>
                    {task.taskUrl && (
                      <p className="text-blue-600 text-xs mb-2">
                        🔗 <a href={task.taskUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-800">
                          {task.taskUrl}
                        </a>
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2 text-sm">
                      {task.rewardPoints > 0 && (
                        <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                          {task.rewardPoints.toLocaleString()} Points
                        </span>
                      )}
                      {task.rewardCurrency && task.rewardCurrencyAmount > 0 && (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">
                          {task.rewardCurrency === "usd" || task.rewardCurrency === "egp" 
                            ? (task.rewardCurrencyAmount / 100).toFixed(2) 
                            : task.rewardCurrencyAmount} {task.rewardCurrency.toUpperCase()}
                        </span>
                      )}
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                        Proof: {task.proofType}
                      </span>
                      <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        Max: {task.maxSubmissionsPerUser}x
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditTask(task)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this task?")) {
                          deleteTaskMutation.mutate(task.id)
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Task" : "Create New Task"}</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                  placeholder="Task title"
                />
              </div>
              <div>
                <Label>Icon</Label>
                <Select
                  value={taskForm.icon}
                  onValueChange={(value) => setTaskForm({...taskForm, icon: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ClipboardCheck">Clipboard Check</SelectItem>
                    <SelectItem value="FileText">File Text</SelectItem>
                    <SelectItem value="Upload">Upload</SelectItem>
                    <SelectItem value="Image">Image</SelectItem>
                    <SelectItem value="Star">Star</SelectItem>
                    <SelectItem value="Award">Award</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Task URL - رابط المهمة (مطلوب)</Label>
              <Input
                value={taskForm.taskUrl}
                onChange={(e) => setTaskForm({...taskForm, taskUrl: e.target.value})}
                placeholder="https://example.com/task"
              />
              <p className="text-xs text-gray-500 mt-1">الرابط الذي سيقوم المستخدم بزيارته لإكمال المهمة</p>
            </div>

            <div>
              <Label>Custom Icon URL (Optional)</Label>
              <Input
                value={taskForm.iconUrl}
                onChange={(e) => setTaskForm({...taskForm, iconUrl: e.target.value})}
                placeholder="https://example.com/icon.png"
              />
              <p className="text-xs text-gray-500 mt-1">رابط أيقونة مخصصة (اختياري)</p>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={taskForm.description}
                onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
                placeholder="Task description"
              />
            </div>

            <div>
              <Label>Instructions (Optional)</Label>
              <Textarea
                value={taskForm.instructions}
                onChange={(e) => setTaskForm({...taskForm, instructions: e.target.value})}
                placeholder="Detailed instructions for completing the task"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Reward Points</Label>
                <Input
                  type="number"
                  value={taskForm.rewardPoints}
                  onChange={(e) => setTaskForm({...taskForm, rewardPoints: parseInt(e.target.value) || 0})}
                />
              </div>
              <div>
                <Label>Reward Currency</Label>
                <Select
                  value={taskForm.rewardCurrency}
                  onValueChange={(value) => setTaskForm({...taskForm, rewardCurrency: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="usd">USD</SelectItem>
                    <SelectItem value="egp">EGP</SelectItem>
                    <SelectItem value="coin">Coins</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Currency Amount</Label>
                <Input
                  type="number"
                  value={taskForm.rewardCurrencyAmount}
                  onChange={(e) => setTaskForm({...taskForm, rewardCurrencyAmount: parseInt(e.target.value) || 0})}
                  placeholder={taskForm.rewardCurrency === "usd" || taskForm.rewardCurrency === "egp" ? "In cents" : "Amount"}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Proof Type</Label>
                <Select
                  value={taskForm.proofType}
                  onValueChange={(value) => setTaskForm({...taskForm, proofType: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="screenshot">Screenshot</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="id">ID/Reference</SelectItem>
                    <SelectItem value="text">Text</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Proof Label</Label>
                <Input
                  value={taskForm.proofLabel}
                  onChange={(e) => setTaskForm({...taskForm, proofLabel: e.target.value})}
                  placeholder="e.g., Upload Screenshot"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Display Order</Label>
                <Input
                  type="number"
                  value={taskForm.displayOrder}
                  onChange={(e) => setTaskForm({...taskForm, displayOrder: parseInt(e.target.value) || 0})}
                />
              </div>
              <div>
                <Label>Max Submissions Per User</Label>
                <Input
                  type="number"
                  value={taskForm.maxSubmissionsPerUser}
                  onChange={(e) => setTaskForm({...taskForm, maxSubmissionsPerUser: parseInt(e.target.value) || 1})}
                  min={1}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={taskForm.isActive}
                onCheckedChange={(checked) => setTaskForm({...taskForm, isActive: checked})}
              />
              <Label>Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTaskDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!taskForm.title || !taskForm.description || createTaskMutation.isPending || updateTaskMutation.isPending}
            >
              {editingTask ? "Update Task" : "Create Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showSubmissionsDialog} onOpenChange={setShowSubmissionsDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Task Submissions</DialogTitle>
          </DialogHeader>
          
          <div className="flex gap-2 mb-4">
            {["pending", "approved", "rejected"].map((status) => (
              <Button
                key={status}
                variant={submissionFilter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setSubmissionFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>

          {submissions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No {submissionFilter} submissions</p>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((submission) => (
                <Card key={submission.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-bold">{submission.task?.title || "Unknown Task"}</h3>
                          <Badge variant={
                            submission.status === "approved" ? "default" :
                            submission.status === "rejected" ? "destructive" :
                            "secondary"
                          }>
                            {submission.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                            {submission.status === "approved" && <CheckCircle className="w-3 h-3 mr-1" />}
                            {submission.status === "rejected" && <XCircle className="w-3 h-3 mr-1" />}
                            {submission.status}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">
                          <strong>User:</strong> {submission.user?.firstName} {submission.user?.lastName} (@{submission.user?.username})
                        </p>
                        
                        <p className="text-sm text-gray-600 mb-2">
                          <strong>Proof Type:</strong> {submission.proofType}
                        </p>
                        
                        <p className="text-xs text-gray-400">
                          Submitted: {new Date(submission.createdAt).toLocaleString()}
                        </p>
                        
                        {submission.reviewNotes && (
                          <p className="text-sm text-red-600 mt-2">
                            <strong>Rejection Reason:</strong> {submission.reviewNotes}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedSubmission(submission)
                            setShowProofDialog(true)
                          }}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Proof
                        </Button>
                        
                        {submission.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              className="bg-green-500 hover:bg-green-600"
                              onClick={() => approveSubmissionMutation.mutate(submission.id)}
                              disabled={approveSubmissionMutation.isPending}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setSelectedSubmission(submission)
                                setShowRejectDialog(true)
                              }}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showProofDialog} onOpenChange={setShowProofDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Submission Proof</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            {selectedSubmission?.proofData?.startsWith("data:image") ? (
              <img 
                src={selectedSubmission.proofData} 
                alt="Proof" 
                className="max-w-full rounded-lg border"
              />
            ) : (
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="text-gray-800 whitespace-pre-wrap">{selectedSubmission?.proofData}</p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProofDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Submission</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <Label>Rejection Reason</Label>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Please provide a reason for rejection..."
              className="mt-2"
            />
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowRejectDialog(false)
              setRejectReason("")
            }}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={!rejectReason.trim() || rejectSubmissionMutation.isPending}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
