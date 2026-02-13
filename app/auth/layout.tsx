import Image from "next/image"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-md py-12">
        <div className="mb-8 flex items-center justify-center">
          <Image src="/logo.svg" alt="Logo" width={48} height={48} />
        </div>
        {children}
      </div>
    </div>
  )
}