'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/auth-context'
import { WalletTransaction } from '@/lib/types'
import { getWalletTransactions, createWalletTransaction, updateWalletBalance } from '@/services/firestore'
import { toast } from 'sonner'
import { 
  ArrowLeft, 
  Wallet, 
  CreditCard, 
  QrCode, 
  ArrowUpRight, 
  ArrowDownLeft,
  Plus,
  Clock,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const rechargeAmounts = [500, 1000, 2000, 5000, 10000]

const paymentMethods = [
  { id: 'CCP', name: 'CCP', description: 'Compte Courant Postal', icon: CreditCard },
  { id: 'BaridiMob', name: 'BaridiMob', description: 'Mobile Payment', icon: CreditCard },
  { id: 'Edahabia', name: 'Edahabia', description: 'Carte Edahabia', icon: CreditCard },
  { id: 'QR', name: 'QR Code', description: 'Scan & Pay', icon: QrCode },
]

export default function WalletPage() {
  const router = useRouter()
  const { user, userData, loading: authLoading, updateUserData } = useAuth()
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [amount, setAmount] = useState('')
  const [selectedMethod, setSelectedMethod] = useState<string>('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    const loadTransactions = async () => {
      if (!user) return
      try {
        const txns = await getWalletTransactions(user.uid)
        setTransactions(txns)
      } catch (error) {
        console.error('Error loading transactions:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTransactions()
  }, [user, authLoading, router])

  const handleRecharge = async () => {
    if (!user || !amount || !selectedMethod) {
      toast.error('Please select an amount and payment method')
      return
    }

    setProcessing(true)
    try {
      // Create transaction record
      await createWalletTransaction({
        userId: user.uid,
        type: 'recharge',
        amount: parseFloat(amount),
        method: selectedMethod as 'CCP' | 'BaridiMob' | 'Edahabia' | 'QR',
        status: 'completed', // In a real app, this would be 'pending' until verified
        description: `Wallet recharge via ${selectedMethod}`,
      })

      // Update wallet balance
      await updateWalletBalance(user.uid, parseFloat(amount))
      
      // Update local user data
      await updateUserData({ 
        walletBalance: (userData?.walletBalance || 0) + parseFloat(amount) 
      })

      toast.success(`Successfully added ${amount} DZD to your wallet!`)
      setAmount('')
      setSelectedMethod('')

      // Refresh transactions
      const txns = await getWalletTransactions(user.uid)
      setTransactions(txns)
    } catch (error) {
      console.error('Error processing recharge:', error)
      toast.error('Failed to process recharge. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading wallet..." />
        </div>
        <Footer />
      </div>
    )
  }

  if (!user || !userData) return null

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          {/* Balance Card */}
          <Card className="mb-8 bg-gradient-to-br from-primary/20 via-primary/10 to-accent/10 border-primary/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground mb-1">Current Balance</p>
                  <div className="text-4xl font-bold">
                    {userData.walletBalance?.toFixed(2) || '0.00'} <span className="text-xl font-normal">DZD</span>
                  </div>
                </div>
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <Wallet className="h-8 w-8 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="recharge">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="recharge">Recharge</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="recharge" className="mt-6 space-y-6">
              {/* Quick Amounts */}
              <Card>
                <CardHeader>
                  <CardTitle>Select Amount</CardTitle>
                  <CardDescription>Choose a preset amount or enter custom</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                    {rechargeAmounts.map((amt) => (
                      <Button
                        key={amt}
                        variant={amount === String(amt) ? 'default' : 'outline'}
                        onClick={() => setAmount(String(amt))}
                        className="h-12"
                      >
                        {amt} DZD
                      </Button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <Label>Custom Amount</Label>
                    <Input
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <CardDescription>Select how you want to pay</CardDescription>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={selectedMethod} onValueChange={setSelectedMethod}>
                    <div className="grid grid-cols-2 gap-4">
                      {paymentMethods.map((method) => (
                        <Label
                          key={method.id}
                          htmlFor={method.id}
                          className={`
                            flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all
                            ${selectedMethod === method.id 
                              ? 'border-primary bg-primary/10' 
                              : 'border-border hover:border-primary/50'
                            }
                          `}
                        >
                          <RadioGroupItem value={method.id} id={method.id} />
                          <method.icon className="h-5 w-5 text-primary" />
                          <div>
                            <p className="font-medium">{method.name}</p>
                            <p className="text-xs text-muted-foreground">{method.description}</p>
                          </div>
                        </Label>
                      ))}
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              <Button 
                className="w-full h-12" 
                onClick={handleRecharge}
                disabled={processing || !amount || !selectedMethod}
              >
                {processing ? (
                  <Clock className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-5 w-5 mr-2" />
                    Recharge {amount ? `${amount} DZD` : 'Now'}
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                  {transactions.length > 0 ? (
                    <div className="space-y-4">
                      {transactions.map((txn) => {
                        const createdAt = txn.createdAt instanceof Date 
                          ? txn.createdAt 
                          : new Date((txn.createdAt as { seconds: number }).seconds * 1000)
                        
                        const isPositive = txn.type === 'recharge' || txn.type === 'refund'
                        
                        return (
                          <div key={txn.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                                isPositive ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'
                              }`}>
                                {isPositive ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                              </div>
                              <div>
                                <p className="font-medium capitalize">{txn.type}</p>
                                <p className="text-xs text-muted-foreground">
                                  {txn.method && `via ${txn.method} • `}
                                  {formatDistanceToNow(createdAt, { addSuffix: true })}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`font-bold ${isPositive ? 'text-primary' : 'text-destructive'}`}>
                                {isPositive ? '+' : '-'}{txn.amount.toFixed(2)} DZD
                              </p>
                              <Badge variant={txn.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                                {txn.status}
                              </Badge>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">No transactions yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
