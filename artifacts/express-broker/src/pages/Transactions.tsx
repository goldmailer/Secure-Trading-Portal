import { Layout } from "@/components/Layout";
import { useGetMyTransactions } from "@workspace/api-client-react";
import { getGetMyTransactionsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowDownToLine, ArrowUpFromLine, History } from "lucide-react";
import { formatCurrency } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function Transactions() {
  const { user } = useAuth();
  const currency = user?.currency ?? "USD";

  const { data: transactions, isLoading } = useGetMyTransactions({
    query: { queryKey: getGetMyTransactionsQueryKey() },
  });

  const statusBadge = (status: string) => {
    if (status === "approved") return <Badge className="bg-secondary/10 text-secondary border-secondary/20 text-xs">Approved</Badge>;
    if (status === "declined") return <Badge variant="destructive" className="text-xs">Declined</Badge>;
    return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300 bg-amber-50">Pending</Badge>;
  };

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Transaction History</h1>
          <p className="text-muted-foreground text-sm mt-1">All your deposits and withdrawals</p>
        </div>

        <div className="bg-card border border-card-border rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : !transactions?.length ? (
            <div className="p-16 text-center text-muted-foreground">
              <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No transactions yet</p>
              <p className="text-sm mt-1">Your transaction history will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {/* Header */}
              <div className="grid grid-cols-5 px-6 py-3 bg-muted/50 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                <span className="col-span-2">Type</span>
                <span>Amount</span>
                <span>Status</span>
                <span className="text-right">Date</span>
              </div>
              {transactions.map(tx => (
                <div key={tx.id} className="grid grid-cols-5 px-6 py-4 items-center hover:bg-muted/30 transition-colors" data-testid={`row-tx-${tx.id}`}>
                  <div className="col-span-2 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === "deposit" ? "bg-secondary/10" : "bg-muted"}`}>
                      {tx.type === "deposit"
                        ? <ArrowDownToLine className="w-3.5 h-3.5 text-secondary" />
                        : <ArrowUpFromLine className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold capitalize">{tx.type}</p>
                      {tx.transactionId && <p className="text-xs text-muted-foreground font-mono">{tx.transactionId.slice(0, 10)}...</p>}
                      {tx.paypalEmail && <p className="text-xs text-muted-foreground">{tx.paypalEmail}</p>}
                    </div>
                  </div>
                  <span className={`font-bold text-sm ${tx.type === "deposit" ? "text-secondary" : "text-foreground"}`}>
                    {tx.type === "deposit" ? "+" : "-"}{formatCurrency(tx.amount, tx.currency)}
                  </span>
                  <span>{statusBadge(tx.status)}</span>
                  <span className="text-xs text-muted-foreground text-right">
                    {new Date(tx.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
