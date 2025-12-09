// Component for dragging and dropping images which will be sent to ML Model for detection
"use client"
import { Button } from "@/components/ui/button"
import { ChangeEvent, FormEvent, useState } from "react"
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { useToast } from "@/components/ui/use-toast"
import Image from "next/image"
import Result from "@/components/result"
import { ReloadIcon } from "@radix-ui/react-icons"

export function ImageBox() {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageURL, setImageURL] = useState<string>()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)
  const { toast } = useToast()

  function onImageUpload(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || !e.target.files[0]) return
    setImageFile(e.target.files[0] ?? null)
    toast({
      variant: "success",
      title: "Image Uploaded",
      description: `${e.target.files[0].name} Uploaded Successfully`,
    })
    setImageURL(URL.createObjectURL(e.target.files[0]))
    setData(null) // Reset result on new upload
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!imageFile) return

    setLoading(true)
    setData(null)

    try {
      // 1. Convert Image to Base64
      const base64Image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(imageFile)
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = error => reject(error)
      })

      // 2. Prepare Payload
      const payload = {
        images: [base64Image],
        similar_images: true,
      }

      // 3. Call API
      const response = await fetch(
        "https://plant.id/api/v3/health_assessment?language=en&details=local_name,description,url,treatment,classification,common_names,cause",
        {
          method: "POST",
          headers: {
            "Api-Key": process.env.NEXT_PUBLIC_PLANT_ID_API_KEY!,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      )

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`)
      }

      const resultData = await response.json()
      setData(resultData)

    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to analyze image. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mt-8 md:mt-4">
      <form encType="multipart/form-data" method="post" onSubmit={handleSubmit}>
        <div className="flex flex-col items-center">
          <label htmlFor="plant-image" className="cursor-pointer">
            <div className="relative w-72 mt-4 flex items-center justify-center aspect-square mx-auto border-2 dark:border-white border-black border-dashed rounded-lg">
              {imageURL ? (
                <Image src={imageURL} alt="Image" fill className="rounded-lg" />
              ) : (
                <div className="flex flex-col gap-2 p-4 justify-center items-center">
                    <CloudUploadOutlinedIcon className="text-3xl" /> {/* Larger icon */}
                    <span className="text-center">Upload Rice Plant Image Here</span>
                  </div>
              )}
              <input
                type="file"
                name="plant-image"
                id="plant-image"
                className="hidden"
                accept=".png, .jpeg, .jpg"
                onChange={onImageUpload}
                required
              />
            </div>
          </label>
          <div className="mt-4">
            {imageFile === null ? (
              <Button disabled className="select-none">
                Add Image to Proceed
              </Button>
            ) : (
              <div className="flex flex-col justify-center gap-4 items-center">
                <p>{imageFile.name} Uploaded!</p>
                {/* Disable the button when the process is running */}
                <Button type="submit" disabled={loading || data}>
                  {loading && (
                    <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Detect Disease
                </Button>
              </div>
            )}
          </div>
        </div>
      </form>
      {data ? <Result data={data} /> : ""}
    </section>
  )
}
