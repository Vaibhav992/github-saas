"use client"

import { Info, CreditCard, Calendar, Plus } from 'lucide-react'
import React, { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Slider } from '~/components/ui/slider'
import { RazorpayButton } from '~/components/ui/razorpay-button'
import { api } from '~/trpc/react'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'

const BillingPage = () => {
    const {data:user, refetch: refetchCredits} = api.project.getMyCredits.useQuery(undefined, {
        staleTime: 30000, 
        refetchOnWindowFocus: false
    })
    const { data: purchaseHistory, refetch: refetchHistory } = api.project.getPurchaseHistory.useQuery(undefined, {
        staleTime: 60000, 
        refetchOnWindowFocus: false
    })
    const [creditsToBuy,setCreditsToBuy] = useState<number[]>([100]);
    const creditsToBuyAmout = creditsToBuy[0]!
    const price = (creditsToBuyAmout * 3).toFixed(2) 
    
  return (
    <div className="space-y-6">
        <div>
            <h1 className='text-xl font-semibold text-gray-900 dark:text-gray-100'>
                Billing
            </h1>
        </div>
        
        {/* Credit Summary Card */}
        <Card className="bg-gradient-to-r from-purple-50/20 to-blue-50/20 dark:from-purple-950/30 dark:to-blue-950/30 border-purple-200/30 dark:border-purple-700/30">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-purple-600 dark:text-purple-400">{user?.credits || 0}</h2>
                        <p className="text-muted-foreground dark:text-gray-400">Available Credits</p>
                    </div>
                    <div className="text-right">
                        <p className="text-lg font-semibold text-green-600 dark:text-green-400">₹{((user?.credits || 0) * 3).toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">Total Value</p>
                    </div>
                </div>
            </CardContent>
        </Card>
        <div className="h-2"></div>
        <div className='bg-primary/10 dark:bg-purple-900/20 px-4 py-2 rounded-md border border-primary/30 dark:border-purple-700/30 text-primary dark:text-purple-300'>
            <div className='flex items-center gap-2'>
                <Info className='size-4'/>
                <p className='text-sm'>
                    Each credit allows you to index 1 file in a repository. 1 credit = ₹3.
                </p>
            </div>
            <p className='text-sm'>
                E.g. If your project has 100 files, you will need 100 credits (₹300) to index it.
            </p>
        </div>
        <div className="h-4"></div>
        <Slider defaultValue={[100]} max={1000} step={10} min={10} onValueChange={(value) => setCreditsToBuy(value) } value={creditsToBuy}/>
        <div className="h-4"></div>
        <RazorpayButton 
          credits={creditsToBuyAmout} 
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0 shadow-2xl hover:shadow-purple-500/25 transition-all duration-300"
          onSuccess={() => {
            refetchCredits();
            refetchHistory();
          }}
        >
            Buy {creditsToBuyAmout} Credits for ₹{price}
        </RazorpayButton>
        <div className="h-4"></div>
        
        {/* Purchase History Section */}
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-purple-500" />
                <h2 className='text-lg font-semibold text-gray-900 dark:text-gray-100'>Purchase History</h2>
            </div>
            
            {purchaseHistory ? (
                purchaseHistory.length > 0 ? (
                    <div className="grid gap-3">
                        {purchaseHistory.map((transaction: any) => (
                            <Card key={transaction.id} className="border-purple-200/20 dark:border-purple-700/20 bg-gradient-to-r from-purple-50/10 to-blue-50/10 dark:from-purple-950/10 dark:to-blue-950/10">
                                <CardContent className="p-4">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-green-500/20 rounded-full">
                                                <Plus className="h-4 w-4 text-green-600 dark:text-green-400" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-green-600 dark:text-green-400">+{transaction.credits} Credits</p>
                                                <p className="text-sm text-muted-foreground dark:text-gray-400 flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {transaction.createdAt.toLocaleString(undefined, { 
                                                        day: 'numeric', 
                                                        month: 'short', 
                                                        year: 'numeric', 
                                                        hour: '2-digit', 
                                                        minute: '2-digit' 
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-green-600 dark:text-green-400">₹{(transaction.credits * 3).toFixed(2)}</p>
                                            <p className="text-xs text-muted-foreground dark:text-gray-400">Payment Successful</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card className="border-dashed border-purple-200/30 dark:border-purple-700/30">
                        <CardContent className="p-6 text-center">
                            <CreditCard className="h-8 w-8 text-muted-foreground dark:text-gray-400 mx-auto mb-2" />
                            <p className="text-muted-foreground dark:text-gray-400">No transactions found.</p>
                            <p className="text-sm text-muted-foreground dark:text-gray-400">Your purchase history will appear here.</p>
                        </CardContent>
                    </Card>
                )
            ) : (
                <Card className="border-purple-200/20 dark:border-purple-700/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-500"></div>
                            <p className="text-gray-600 dark:text-gray-400">Loading transaction history...</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    </div>
  )
}

export default BillingPage