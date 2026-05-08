import { useState } from "react";
import { useAdminGetUsers, useAdminGetTransactions, useAdminDeleteUser, useAdminUpdateBalance, useAdminApproveTransaction, useAdminDeclineTransaction } from "@workspace/api-client-react";
import { getAdminGetUsersQueryKey, getAdminGetTransactionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Shield, Trash2, CheckCircle, XCircle, Users, ArrowDownToLine, ArrowUpFromLine, Edit3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function Admin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [editUser, setEditUser] = useState<{ id: number; balance: number; btcBalance: number } | null>(null);
  const [editBalance, setEditBalance] = useState("");
  const [editBtcBalance, setEditBtcBalance] = useState("");

  const { data: users, isLoading: usersLoading } = useAdminGetUsers({ query: { queryKey: getAdminGetUsersQueryKey() } });
  const { data: transactions, isLoading: txLoading } = useAdminGetTransactions({ query: { queryKey: getAdminGetTransactionsQueryKey() } });

  const deleteUser = useAdminDeleteUser();
  const updateBalance = useAdminUpdateBalance();
  const approveTransaction = useAdminApproveTransaction();
  const declineTransaction = useAdminDeclineTransaction();

  const handleDelete = async (id: number) => {
    if (!confirm("Permanently delete this user?")) return;
    try {
      await deleteUser.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
      toast({ title: "User deleted" });
    } catch {
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  const handleUpdateBalance = async () => {
    if (!editUser) return;
    try {
      await updateBalance.mutateAsync({
        id: editUser.id,
        data: { balance: parseFloat(editBalance) || 0, btcBalance: parseFloat(editBtcBalance) || 0 },
      });
      queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
      setEditUser(null);
      toast({ title: "Balance updated" });
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await approveTransaction.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getAdminGetTransactionsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
      toast({ title: "Transaction approved" });
    } catch {
      toast({ title: "Approve failed", variant: "destructive" });
    }
  };

  const handleDecline = async (id: number) => {
    try {
      await declineTransaction.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getAdminGetTransactionsQueryKey() });
      toast({ title: "Transaction declined" });
    } catch {
      toast({ title: "Decline failed", variant: "destructive" });
    }
  };

  const statusBadge = (status: string) => {
    if (status === "approved") return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Approved</Badge>;
    if (status === "declined") return <Badge variant="destructive" className="text-xs">Declined</Badge>;
    return <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">Pending</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin header */}
      <div className="bg-red-950 border-b border-red-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-red-400" />
          <span className="font-black text-white uppercase tracking-widest text-sm">Express Broker — Admin Panel</span>
        </div>
        <Link href="/dashboard">
          <Button variant="outline" size="sm" className="text-white border-red-800 hover:bg-red-900">Back to Dashboard</Button>
        </Link>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <Tabs defaultValue="users">
          <TabsList className="mb-6">
            <TabsTrigger value="users" className="gap-2">
              <Users className="w-3.5 h-3.5" /> Users ({users?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              Transactions ({transactions?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          {/* Users tab */}
          <TabsContent value="users">
            <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-border bg-muted/30">
                <h2 className="font-bold">All Users</h2>
                <p className="text-xs text-muted-foreground">Complete credentials and balance management</p>
              </div>
              {usersLoading ? (
                <div className="p-6 space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
              ) : !users?.length ? (
                <div className="p-12 text-center text-muted-foreground">No users registered yet.</div>
              ) : (
                <div className="divide-y divide-border">
                  {users.map(user => (
                    <div key={user.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4" data-testid={`row-user-${user.id}`}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm">{user.email}</span>
                          {user.isVerified ? (
                            <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Verified</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs text-amber-600">Unverified</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 font-mono break-all">
                          <span className="font-semibold text-foreground">Password hash:</span> {user.passwordHash.slice(0, 30)}...
                        </p>
                        <div className="flex gap-4 mt-1.5 text-xs text-muted-foreground flex-wrap">
                          <span>Name: <span className="text-foreground font-medium">{user.name ?? "—"}</span></span>
                          <span>Country: <span className="text-foreground font-medium">{user.country ?? "—"}</span></span>
                          <span>Balance: <span className="text-foreground font-bold">{user.balance?.toFixed(2)} {user.currency}</span></span>
                          <span>BTC: <span className="text-foreground font-bold">{user.btcBalance?.toFixed(6)}</span></span>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs"
                          onClick={() => { setEditUser({ id: user.id, balance: user.balance, btcBalance: user.btcBalance }); setEditBalance(user.balance.toString()); setEditBtcBalance(user.btcBalance.toString()); }}
                          data-testid={`button-edit-balance-${user.id}`}
                        >
                          <Edit3 className="w-3 h-3" /> Edit Balance
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="gap-1.5 text-xs"
                          onClick={() => handleDelete(user.id)}
                          data-testid={`button-delete-user-${user.id}`}
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Transactions tab */}
          <TabsContent value="transactions">
            <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-border bg-muted/30">
                <h2 className="font-bold">All Transactions</h2>
                <p className="text-xs text-muted-foreground">Approve or decline pending deposits and withdrawals</p>
              </div>
              {txLoading ? (
                <div className="p-6 space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
              ) : !transactions?.length ? (
                <div className="p-12 text-center text-muted-foreground">No transactions yet.</div>
              ) : (
                <div className="divide-y divide-border">
                  {transactions.map(tx => (
                    <div key={tx.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4" data-testid={`row-tx-admin-${tx.id}`}>
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${tx.type === "deposit" ? "bg-green-100" : "bg-red-100"}`}>
                          {tx.type === "deposit"
                            ? <ArrowDownToLine className="w-3.5 h-3.5 text-green-600" />
                            : <ArrowUpFromLine className="w-3.5 h-3.5 text-red-600" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm capitalize">{tx.type}</span>
                            {statusBadge(tx.status)}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5 flex gap-3 flex-wrap">
                            <span>User #{tx.userId}</span>
                            <span className="font-semibold text-foreground">{tx.amount.toFixed(2)} {tx.currency}</span>
                            {tx.transactionId && <span className="font-mono">TxID: {tx.transactionId.slice(0, 12)}...</span>}
                            {tx.paypalEmail && <span>PayPal: {tx.paypalEmail}</span>}
                            <span>{new Date(tx.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      {tx.status === "pending" && (
                        <div className="flex gap-2 shrink-0">
                          <Button
                            size="sm"
                            className="gap-1.5 text-xs bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprove(tx.id)}
                            disabled={approveTransaction.isPending}
                            data-testid={`button-approve-tx-${tx.id}`}
                          >
                            <CheckCircle className="w-3 h-3" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="gap-1.5 text-xs"
                            onClick={() => handleDecline(tx.id)}
                            disabled={declineTransaction.isPending}
                            data-testid={`button-decline-tx-${tx.id}`}
                          >
                            <XCircle className="w-3 h-3" /> Decline
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit balance dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit User Balance</DialogTitle>
            <DialogDescription>Set new balance values for user #{editUser?.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium block mb-1.5">Balance (fiat)</label>
              <Input
                type="number"
                value={editBalance}
                onChange={e => setEditBalance(e.target.value)}
                placeholder="0.00"
                data-testid="input-edit-balance"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1.5">BTC Balance</label>
              <Input
                type="number"
                value={editBtcBalance}
                onChange={e => setEditBtcBalance(e.target.value)}
                placeholder="0.00000000"
                step="0.00000001"
                data-testid="input-edit-btc-balance"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button className="flex-1" onClick={handleUpdateBalance} disabled={updateBalance.isPending} data-testid="button-confirm-edit-balance">
                {updateBalance.isPending ? "Saving..." : "Save Balance"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
