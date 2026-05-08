import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import { useGetMyTransactions, useGetDailyEarnings, useGetBtcRate } from "@workspace/api-client-react";
import { getGetMyTransactionsQueryKey, getGetDailyEarningsQueryKey, getGetBtcRateQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowDownToLine, ArrowUpFromLine, Bitcoin, TrendingUp,
  TrendingDown, Clock, CheckCircle, XCircle, BarChart3, DollarSign, Activity
} from "lucide-react";
import { formatCurrency, formatBtc, getCurrencySymbol } from "@/lib/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const ADMIN_PIN = "2006";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  // Admin Easter egg
  const [tapCount, setTapCount] = useState(0);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");

  const handleLogoTap = useCallback(() => {
    setTapCount(prev => {
      const next = prev + 1;
      if (next >= 10) {
        setShowPinDialog(true);
        return 0;
      }
      return next;
    });
  }, []);

  const handlePinSubmit = () => {
    if (pin === ADMIN_PIN) {
      setShowPinDialog(false);
      setPin("");
      setPinError("");
      setLocation("/admin");
    } else {
      setPinError("Incorrect PIN. Try again.");
    }
  };

  const { data: transactions, isLoading: txLoading } = useGetMyTransactions({
    query: { queryKey: getGetMyTransactionsQueryKey() },
  });

  const { data: dailyEarnings, isLoading: earningsLoading } = useGetDailyEarnings({
    query: { queryKey: getGetDailyEarningsQueryKey() },
  });

  const { data: btcRate } = useGetBtcRate({
    query: { queryKey: getGetBtcRateQueryKey() },
  });

  const currency = user?.currency ?? "USD";
  const symbol = getCurrencySymbol(currency);
  const balance = user?.balance ?? 0;
  const btcBalance = user?.btcBalance ?? 0;
  const btcUsd = btcRate?.usd ?? 65000;

  const approvedDeposits = transactions?.filter(t => t.type === "deposit" && t.status === "approved") ?? [];
  const totalDeposited = approvedDeposits.reduce((s, t) => s + t.amount, 0);
  const approvedWithdrawals = transactions?.filter(t => t.type === "withdrawal" && t.status === "approved") ?? [];
  const totalWithdrawn = approvedWithdrawals.reduce((s, t) => s + t.amount, 0);
  const pendingCount = transactions?.filter(t => t.status === "pending").length ?? 0;

  // Chart data — group transactions by date
  const chartData = (() => {
    if (!transactions?.length) return [];
    const byDate: Record<string, { date: string; deposits: number; withdrawals: number }> = {};
    transactions.forEach(tx => {
      const date = new Date(tx.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (!byDate[date]) byDate[date] = { date, deposits: 0, withdrawals: 0 };
      if (tx.type === "deposit" && tx.status === "approved") byDate[date].deposits += tx.amount;
      if (tx.type === "withdrawal" && tx.status === "approved") byDate[date].withdrawals += tx.amount;
    });
    return Object.values(byDate).slice(-14);
  })();

  const recentTx = (transactions ?? []).slice(0, 5);

  const statusBadge = (status: string) => {
    if (status === "approved") return <Badge className="bg-secondary/10 text-secondary border-secondary/20 text-xs">Approved</Badge>;
    if (status === "declined") return <Badge variant="destructive" className="text-xs">Declined</Badge>;
    return <Badge variant="outline" className="text-xs">Pending</Badge>;
  };

  return (
    <Layout onLogoTap={handleLogoTap}>
      {/* Admin PIN dialog */}
      <Dialog open={showPinDialog} onOpenChange={setShowPinDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Admin Access</DialogTitle>
            <DialogDescription>Enter your admin PIN to continue.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <Input
              type="password"
              placeholder="Enter PIN"
              value={pin}
              onChange={e => { setPin(e.target.value); setPinError(""); }}
              onKeyDown={e => e.key === "Enter" && handlePinSubmit()}
              data-testid="input-admin-pin"
              maxLength={6}
            />
            {pinError && <p className="text-xs text-destructive">{pinError}</p>}
            <Button className="w-full" onClick={handlePinSubmit} data-testid="button-admin-pin-submit">
              Access Admin Panel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-foreground">
              Welcome back, {user?.name?.split(" ")[0] || "Investor"}
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setLocation("/deposit")} className="gap-1.5" data-testid="button-deposit-quick">
              <ArrowDownToLine className="w-3.5 h-3.5" /> Deposit
            </Button>
            <Button size="sm" variant="outline" onClick={() => setLocation("/withdraw")} className="gap-1.5" data-testid="button-withdraw-quick">
              <ArrowUpFromLine className="w-3.5 h-3.5" /> Withdraw
            </Button>
          </div>
        </div>

        {/* Balance cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Main balance */}
          <div className="col-span-1 sm:col-span-2 bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-6 text-primary-foreground shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs uppercase tracking-widest opacity-70">Portfolio Balance</p>
                <div className="text-4xl font-black mt-1">
                  {user ? formatCurrency(balance, currency) : <Skeleton className="h-10 w-36 bg-primary-foreground/20" />}
                </div>
                <p className="text-xs opacity-60 mt-1">{currency}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-foreground/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="flex gap-6">
              <div>
                <p className="text-xs opacity-60">Deposited</p>
                <p className="font-bold text-sm">{formatCurrency(totalDeposited, currency)}</p>
              </div>
              <div>
                <p className="text-xs opacity-60">Withdrawn</p>
                <p className="font-bold text-sm">{formatCurrency(totalWithdrawn, currency)}</p>
              </div>
            </div>
          </div>

          {/* BTC balance */}
          <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <p className="text-xs text-muted-foreground uppercase tracking-widest">BTC Balance</p>
              <Bitcoin className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-black text-foreground" data-testid="text-btc-balance">
              {btcBalance.toFixed(6)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">BTC</p>
            <p className="text-sm font-medium text-secondary mt-2">
              ≈ {formatCurrency(btcBalance * btcUsd, currency)}
            </p>
          </div>

          {/* Daily earnings */}
          <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <p className="text-xs text-muted-foreground uppercase tracking-widest">Daily Earnings</p>
              <TrendingUp className="w-4 h-4 text-secondary" />
            </div>
            {earningsLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <>
                <p className="text-2xl font-black text-secondary" data-testid="text-daily-earnings">
                  +{dailyEarnings?.btcEarningsPerDay?.toFixed(4) ?? "0.0000"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">BTC per day</p>
                <p className="text-sm font-medium text-foreground mt-2">
                  ≈ {formatCurrency((dailyEarnings?.btcEarningsPerDay ?? 0) * btcUsd, currency)}/day
                </p>
              </>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card border border-card-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-secondary" />
              <span className="text-xs text-muted-foreground">Approved</span>
            </div>
            <p className="text-xl font-bold">{approvedDeposits.length + approvedWithdrawals.length}</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-amber-500" />
              <span className="text-xs text-muted-foreground">Pending</span>
            </div>
            <p className="text-xl font-bold">{pendingCount}</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">Total Tx</span>
            </div>
            <p className="text-xl font-bold">{transactions?.length ?? 0}</p>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-foreground">Transaction Activity</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Deposits vs Withdrawals (last 14 days)</p>
            </div>
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
          </div>
          {txLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              No transaction data yet. Make your first deposit to start earning.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barSize={12} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={40} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                  formatter={(v: number) => [formatCurrency(v, currency), ""]}
                />
                <Bar dataKey="deposits" name="Deposits" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="withdrawals" name="Withdrawals" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent transactions */}
        <div className="bg-card border border-card-border rounded-2xl shadow-sm">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-foreground">Recent Transactions</h2>
            <Button variant="ghost" size="sm" onClick={() => setLocation("/transactions")} data-testid="button-view-all-transactions">
              View All
            </Button>
          </div>
          {txLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : recentTx.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">
              <ArrowDownToLine className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p>No transactions yet.</p>
              <Button size="sm" className="mt-4" onClick={() => setLocation("/deposit")}>Make First Deposit</Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentTx.map(tx => (
                <div key={tx.id} className="px-6 py-4 flex items-center justify-between" data-testid={`row-transaction-${tx.id}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center ${tx.type === "deposit" ? "bg-secondary/10" : "bg-primary/10"}`}>
                      {tx.type === "deposit"
                        ? <ArrowDownToLine className="w-4 h-4 text-secondary" />
                        : <ArrowUpFromLine className="w-4 h-4 text-primary" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold capitalize">{tx.type}</p>
                      <p className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold text-sm ${tx.type === "deposit" ? "text-secondary" : "text-foreground"}`}>
                      {tx.type === "deposit" ? "+" : "-"}{formatCurrency(tx.amount, tx.currency)}
                    </span>
                    {statusBadge(tx.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BTC rate */}
        <div className="bg-card border border-card-border rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bitcoin className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium">Bitcoin Rate</span>
          </div>
          <div className="text-right">
            <p className="font-bold text-sm">{btcRate ? formatCurrency(btcRate.usd, "USD") : "--"}</p>
            <p className="text-xs text-muted-foreground">
              Updated {btcRate ? new Date(btcRate.updatedAt).toLocaleTimeString() : "--"}
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
