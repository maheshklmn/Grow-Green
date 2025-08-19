import { Button } from "@/components/ui/button"
import Link from "next/link"
import { siteConfig } from "@/config/site"

export default function Introduction() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center">
      <div className="w-11/12 max-w-3xl flex flex-col items-center text-center">
        <h1 className="scroll-m-20 mb-6 text-5xl font-extrabold tracking-tight lg:text-6xl xl:text-7xl uppercase gradient-text">
          {siteConfig.name}
        </h1>
        <h2 className="scroll-m-20 border-b pb-2 text-xl md:text-2xl font-semibold tracking-tight transition-colors first:mt-0">
          <span className="gradient-text">Prakriti Ki Suraksha, </span>  Machine Learning Ke Saath
        </h2>
        <Button className="my-10 text-lg py-6 px-8" asChild>
          <Link href="/home">Use {siteConfig.name}</Link>
        </Button>
      </div>
    </section>
  )
}
