import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { User, BigTask, BigTaskSubmission } from "@shared/schema"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  ClipboardCheck,
  FileText,
  Upload,
  Image,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  Star,
  Coins,
  DollarSign,
  Award,
} from "lucide-react"

interface BigTaskPageProps {
  user: User
}

const iconMap: { [key: string]: any } = {
  ClipboardCheck,
  FileText,
  Upload,
  Image,
  Star,
  Award,
}

export default function BigTaskPage({ user }: BigTaskPageProps) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedTask, setSelectedTask] = useState<BigTask | null>(null)
  const [proofData, setProofData] = useState("")
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)

  const { data: tasksData, isLoading: tasksLoading } = useQuery<{ tasks: BigTask[] }>({
    queryKey: ["/api/big-tasks"],
    queryFn: () => apiRequest("GET", "/api/big-tasks")
  })

  const { data: submissionsData } = useQuery<{ submissions: BigTaskSubmission[] }>({
    queryKey: ["/api/big-tasks/user", user.id, "submissions"],
    queryFn: () => apiRequest("GET", `/api/big-tasks/user/${user.id}/submissions`)
  })

  const submitMutation = useMutation({
    mutationFn: ({ taskId, proofData }: { taskId: number; proofData: string }) =>
      apiRequest("POST", `/api/big-tasks/${taskId}/submit`, {
        userId: user.id,
        proofData,
        proofType: selectedTask?.proofType || "text"
      }),
    onSuccess: () => {
      toast("Submission sent successfully! Waiting for review.")
      queryClient.invalidateQueries({ queryKey: ["/api/big-tasks/user", user.id, "submissions"] })
      setShowSubmitDialog(false)
      setSelectedTask(null)
      setProofData("")
    },
    onError: (error: any) => {
      toast(error.message || "Failed to submit task", "error")
    }
  })

  const getSubmissionForTask = (taskId: number) => {
    return submissionsData?.submissions?.find(s => s.taskId === taskId)
  }

  const getStatusBadge = (submission: BigTaskSubmission | undefined) => {
    if (!submission) return null
    
    switch (submission.status) {
      case "pending":
        return (
          <Badge className="bg-yellow-500 text-white flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pending Review
          </Badge>
        )
      case "approved":
        return (
          <Badge className="bg-green-500 text-white flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge className="bg-red-500 text-white flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Rejected
          </Badge>
        )
      default:
        return null
    }
  }

  const getRewardDisplay = (task: BigTask) => {
    const rewards = []
    if (task.rewardPoints > 0) {
      rewards.push(`${task.rewardPoints.toLocaleString()} Points`)
    }
    if (task.rewardCurrency && task.rewardCurrencyAmount > 0) {
      const currencySymbol = task.rewardCurrency === "usd" ? "$" : 
                            task.rewardCurrency === "egp" ? "£" : ""
      const amount = task.rewardCurrency === "usd" || task.rewardCurrency === "egp" 
        ? (task.rewardCurrencyAmount / 100).toFixed(2) 
        : task.rewardCurrencyAmount.toLocaleString()
      rewards.push(`${currencySymbol}${amount} ${task.rewardCurrency.toUpperCase()}`)
    }
    return rewards.join(" + ") || "No reward"
  }

  const handleOpenSubmit = (task: BigTask) => {
    setSelectedTask(task)
    setProofData("")
    setShowSubmitDialog(true)
  }

  const handleSubmit = () => {
    if (!selectedTask) {
      toast("Please select a task", "error")
      return
    }
    
    if (!proofData || proofData.trim().length === 0) {
      toast("Please provide the required proof", "error")
      return
    }
    
    console.log("Submitting task:", selectedTask.id, "proof length:", proofData.length)
    submitMutation.mutate({ taskId: selectedTask.id, proofData })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProofData(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const tasks = tasksData?.tasks || []

  const TaskIcon = ({ task }: { task: BigTask }) => {
    if (task.iconUrl) {
      return <img src={task.iconUrl} alt={task.title} className="w-8 h-8 object-contain" />
    }
    const Icon = iconMap[task.icon] || ClipboardCheck
    return <Icon className="w-8 h-8 text-blue-600" />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-b-3xl shadow-lg">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Big Tasks</h1>
          <p className="text-indigo-100 text-sm">
            Complete tasks and earn rewards
          </p>
        </div>
      </div>

      <div className="px-4 py-6 space-y-4">
        <Card className="bg-white rounded-2xl shadow-lg border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">Your Balances</h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-xl border border-blue-200 text-center">
                <div className="text-xs text-gray-600 mb-1">Points</div>
                <div className="text-lg font-bold text-blue-600">{user.points.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-3 rounded-xl border border-green-200 text-center">
                <div className="text-xs text-gray-600 mb-1">USD</div>
                <div className="text-lg font-bold text-green-600">${(user.usdBalance / 100).toFixed(2)}</div>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-3 rounded-xl border border-purple-200 text-center">
                <div className="text-xs text-gray-600 mb-1">EGP</div>
                <div className="text-lg font-bold text-purple-600">£{(user.egpBalance / 100).toFixed(2)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="text-lg font-bold text-gray-800 px-1">Available Tasks</h2>
          
          {tasksLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : tasks.length === 0 ? (
            <Card className="bg-white rounded-2xl shadow-lg border-0">
              <CardContent className="p-8 text-center">
                <ClipboardCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No tasks available at the moment</p>
                <p className="text-sm text-gray-400 mt-2">Check back later for new tasks!</p>
              </CardContent>
            </Card>
          ) : (
            tasks.map((task) => {
              const submission = getSubmissionForTask(task.id)
              const canSubmit = !submission || (submission.status === "rejected" && task.maxSubmissionsPerUser > 1)
              
              return (
                <Card 
                  key={task.id} 
                  className="bg-white rounded-2xl shadow-lg border-0 overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <CardContent className="p-0">
                    <div className="p-4">
                      <div 
                        className="flex items-center"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center mr-4">
                          <TaskIcon task={task} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800 truncate">{task.title}</h3>
                          {getStatusBadge(submission)}
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">{task.description}</p>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center gap-1 text-sm">
                            {task.rewardPoints > 0 && (
                              <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1">
                                <Star className="w-3 h-3" />
                                {task.rewardPoints.toLocaleString()}
                              </span>
                            )}
                            {task.rewardCurrency && task.rewardCurrencyAmount > 0 && (
                              <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1">
                                {task.rewardCurrency === "coin" ? (
                                  <Coins className="w-3 h-3" />
                                ) : (
                                  <DollarSign className="w-3 h-3" />
                                )}
                                {task.rewardCurrency === "usd" || task.rewardCurrency === "egp" 
                                  ? (task.rewardCurrencyAmount / 100).toFixed(2) 
                                  : task.rewardCurrencyAmount.toLocaleString()}
                                {" "}{task.rewardCurrency.toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {canSubmit && (
                          <ChevronRight className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    {task.taskUrl && (
                      <div className="px-4 pb-3 pt-0">
                        <a 
                          href={task.taskUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="block w-full"
                        >
                          <Button 
                            variant="outline" 
                            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white border-0 font-semibold"
                            size="sm"
                          >
                            🔗 افتح المهمة
                          </Button>
                        </a>
                      </div>
                    )}
                    
                    {canSubmit && !submission && (
                      <div className="px-4 pb-3 pt-0">
                        <Button 
                          onClick={() => handleOpenSubmit(task)}
                          className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                          size="sm"
                        >
                          📤 إرسال الإثبات
                        </Button>
                      </div>
                    )}
                    
                    {submission?.status === "rejected" && submission.reviewNotes && (
                      <div className="px-4 pb-4 pt-0">
                        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                          <p className="text-sm text-red-600">
                            <span className="font-semibold">Rejection reason: </span>
                            {submission.reviewNotes}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {submission?.status === "approved" && (
                      <div className="px-4 pb-4 pt-0">
                        <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                          <p className="text-sm text-green-600 font-medium">
                            Task completed! You earned {getRewardDisplay(task)}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800">
              {selectedTask?.title}
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              {selectedTask?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTask?.taskUrl && (
            <div className="my-4">
              <a 
                href={selectedTask.taskUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block w-full"
              >
                <Button 
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
                  size="lg"
                >
                  🔗 افتح المهمة الآن
                </Button>
              </a>
            </div>
          )}
          
          {selectedTask?.instructions && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 my-4">
              <h4 className="font-semibold text-blue-800 mb-2">التعليمات:</h4>
              <p className="text-sm text-blue-700 whitespace-pre-line">{selectedTask.instructions}</p>
            </div>
          )}
          
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 my-4">
            <h4 className="font-semibold text-yellow-800 mb-1">Reward:</h4>
            <p className="text-lg font-bold text-yellow-700">
              {selectedTask && getRewardDisplay(selectedTask)}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">
                {selectedTask?.proofLabel || "Upload Proof"}
              </Label>
              
              {selectedTask?.proofType === "screenshot" || selectedTask?.proofType === "image" ? (
                <div className="mt-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                  {proofData && proofData.startsWith("data:image") && (
                    <div className="mt-3">
                      <img 
                        src={proofData} 
                        alt="Preview" 
                        className="max-h-48 rounded-xl border border-gray-200"
                      />
                    </div>
                  )}
                </div>
              ) : selectedTask?.proofType === "id" ? (
                <Input
                  type="text"
                  placeholder="Enter your ID or reference number"
                  value={proofData}
                  onChange={(e) => setProofData(e.target.value)}
                  className="mt-2"
                />
              ) : (
                <Textarea
                  placeholder="Enter your proof or details here..."
                  value={proofData}
                  onChange={(e) => setProofData(e.target.value)}
                  className="mt-2 min-h-[100px]"
                />
              )}
            </div>
          </div>

          <DialogFooter className="gap-3 mt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowSubmitDialog(false)}
              className="flex-1 rounded-xl"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!proofData.trim() || submitMutation.isPending}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white flex-1 rounded-xl"
            >
              {submitMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting...</span>
                </div>
              ) : "Submit Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
