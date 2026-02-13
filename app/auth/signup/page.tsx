import Link from "next/link"
import Image from "next/image"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function Signup() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="text-sm text-zinc-600">Choose the type that fits you</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium">Individual</h2>
            <p className="text-sm text-zinc-600">For students, teachers, and staff</p>
          </CardHeader>
          <CardContent>
            <Link href="/auth/signup/individual">
              <Button className="w-full">Sign up as Individual</Button>
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium">Organisation</h2>
            <p className="text-sm text-zinc-600">For schools, colleges, and institutes</p>
          </CardHeader>
          <CardContent>
            <Link href="/auth/signup/organisation">
              <Button className="w-full">Sign up as Organisation</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      <p className="text-center text-sm text-zinc-600">
        Already have an account? <Link href="/auth/login" className="underline">Log in</Link>
      </p>
    </div>
  )
}