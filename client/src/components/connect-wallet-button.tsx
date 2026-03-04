
import { Button } from "@/components/ui/button"
import { Wallet } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export function ConnectWalletButton() {
  const [walletConnected, setWalletConnected] = useState(false)
  const { toast } = useToast()

  const handleConnectWallet = () => {
    // TODO: Implement actual Telegram wallet connection
    setWalletConnected(!walletConnected)
    toast(walletConnected ? "Wallet disconnected" : "Wallet connected!")
  }

  return (
    <Button
      onClick={handleConnectWallet}
      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold px-4 py-2 rounded-xl shadow-lg"
    >
      <Wallet className="w-4 h-4 mr-2" />
      {walletConnected ? "Connected" : "Connect"}
    </Button>
  )
}
