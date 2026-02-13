"use client"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import Image from "next/image"

const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
const plans = ["free","basic","premium","enterprise"]

export default function OrganisationSignup() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [phone, setPhone] = useState("")
  const [subscriptionPlan, setSubscriptionPlan] = useState("free")
  const [timezone, setTimezone] = useState("UTC")
  const [workingDays, setWorkingDays] = useState<string[]>(["Monday","Tuesday","Wednesday","Thursday","Friday"])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleDay(day: string) {
    setWorkingDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await fetch("/api/auth/signup/organisation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, phone, subscriptionPlan, settings: { timezone, workingDays } }),
    })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError((data as any).error || "Unable to sign up")
      return
    }
    const callbackUrl = "/dashboard"
    router.push(`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">

          <div>
            <h1 className="text-xl font-semibold">Sign up your Organisation</h1>
            <p className="text-sm text-zinc-600">Create an organisation account</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Organisation name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Institute" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@acme.edu" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 000 1234" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan">Subscription plan</Label>
            <select id="plan" className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm" value={subscriptionPlan} onChange={(e) => setSubscriptionPlan(e.target.value)}>
              {plans.map((p) => (
                <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input id="timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="UTC" />
          </div>
          <div className="space-y-2">
            <Label>Working days</Label>
            <div className="grid grid-cols-3 gap-2">
              {days.map((d) => (
                <label key={d} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={workingDays.includes(d)} onChange={() => toggleDay(d)} />
                  {d}
                </label>
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Creating..." : "Create organisation"}</Button>
          <p className="text-center text-sm text-zinc-600">Already have an account? <a href="/auth/login" className="underline">Log in</a></p>
        </form>
      </CardContent>
    </Card>
  )
}
