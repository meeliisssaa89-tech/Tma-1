import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"

export function ExchangeRateInfoSettingsComponent() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [infoText, setInfoText] = useState("")

  const { data: settings } = useQuery({
    queryKey: ["/api/admin/exchange-rate-info-settings"],
    onSuccess: (data) => {
      if (data?.settings?.infoText) {
        setInfoText(data.settings.infoText)
      }
    }
  })

  const updateMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/exchange-rate-info-settings", { infoText }),
    onSuccess: () => {
      toast("Exchange rate info updated successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/exchange-rate-info-settings"] })
      queryClient.invalidateQueries({ queryKey: ["/api/exchange-rate-info-settings"] })
    },
    onError: () => {
      toast("Failed to update exchange rate info", "error")
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Exchange Rate Info Text</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Enter exchange rate display text (e.g., 20000 AD points = $2 USD | 200 points = £100 EGP)"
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
