import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"

export function WithdrawalInfoSettingsComponent() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [infoText, setInfoText] = useState("")

  const { data: settings } = useQuery({
    queryKey: ["/api/admin/withdrawal-info-settings"],
    onSuccess: (data) => {
      if (data?.settings?.infoText) {
        setInfoText(data.settings.infoText)
      }
    }
  })

  const updateMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/withdrawal-info-settings", { infoText }),
    onSuccess: () => {
      toast("Withdrawal info updated successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/withdrawal-info-settings"] })
      queryClient.invalidateQueries({ queryKey: ["/api/withdrawal-info-settings"] })
    },
    onError: () => {
      toast("Failed to update withdrawal info", "error")
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Withdrawal Info Text</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Enter withdrawal info text (e.g., minimum amounts, processing time)"
          value={infoText}
          onChange={(e) => setInfoText(e.target.value)}
          className="min-h-24"
        />
        <Button 
          onClick={() => updateMutation.mutate()}
          disabled={updateMutation.isPending}
          className="w-full"
        >
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </CardContent>
    </Card>
  )
}
