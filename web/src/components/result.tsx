import { Prediction } from "@/lib/types"

// For development purpose
import { sampleData } from "@/lib/sample-data"

interface ResultProps {
  data: Prediction
}

export default function Result({ data }: ResultProps) {
  console.log(data)
  const prediction = data.result

  // Filter for Rice-related suggestions
  // Logic: 
  // 1. Include if explicitly "Rice" or "Oryza".
  // 2. Exclude if explicitly for another specific crop (Tomato, Potato, Pepper, etc.) in the Name.
  // 3. Include generic diseases (Fungi, Rust, etc.) that pass the exclusion check.
  const riceSuggestions = prediction.disease.suggestions.filter((disease) => {
    const taxonomy = disease.details.classification || []
    const name = disease.name.toLowerCase()
    const desc = disease.details.description.toLowerCase()

    // 1. Positive Match
    const isRiceEncoded = 
      taxonomy.some((t) => t.toLowerCase().includes("oryza")) ||
      name.includes("rice") ||
      desc.includes("rice")

    if (isRiceEncoded) return true;

    // 2. Negative Match (Explicitly other crops)
    // We mainly check the Name for specific crop diseases (e.g., "Tomato Early Blight")
    const otherCrops = ["tomato", "potato", "pepper", "cherry", "corn", "wheat", "maize", "soybean", "apple", "grape", "citrus", "rose"]
    const isExplicitlyOther = otherCrops.some(crop => name.includes(crop));

    if (isExplicitlyOther) return false;

    // 3. Default to Keep (Generic diseases like "Fungi", "Rust", "Leaf Spot")
    return true;
  })

  // If the plant is unhealthy, we check if we found any rice-specific diseases.
  // If not, we treat it as a non-rice plant (or at least filter it out).
  const isRiceDiseaseFound = !prediction.is_healthy.binary && riceSuggestions.length > 0
  
  // If it's healthy, we assume it's a Rice plant for now (limit of current API usage),
  // or we could block it, but showing "Healthy" is usually safe.
  const showSuccess = prediction.is_healthy.binary
  const showFailure = !prediction.is_healthy.binary && !isRiceDiseaseFound

  return (
    <div className="w-screen mt-8">
      {/* If the image is not a plant just show one line */}
      {prediction.is_plant.binary ? (
        <div className="p-8 bg-secondary">
          {showFailure ? (
             <div className="text-center">
             <p className="text-2xl text-red-500">Not identified as a Rice Plant</p>
             <p className="mt-2 text-lg">
               The detected issues do not appear to be related to Rice (Oryza sativa). 
               Please ensure you uploaded a clear image of a Rice plant.
             </p>
           </div>
          ) : (
            <>
              <p className="text-center text-3xl md:text-4xl">
                Rice Plant is{"  "}
                <span className="font-bold">
                  {prediction.is_healthy.binary ? (
                    <span className="gradient-text">Healthy</span>
                  ) : (
                    <span className="text-red-500">Unhealthy</span>
                  )}
                </span>
              </p>
              {/* If the plant is healthy display a motivated message :) */}
              {prediction.is_healthy.binary && (
                <p className="text-center mt-4 text-lg">
                  Your rice plant looks healthy! Keep up the good work.
                </p>
              )}
              {/* If the plant is unhealthy then only display the diseases */}
              {!prediction.is_healthy.binary && (
                <div>
                  <p className="text-center text-lg md:text-2xl mt-8">
                    Potential Rice Diseases
                  </p>
                  <div
                    className={`${
                      riceSuggestions.length === 1 ? "" : "md:grid-cols-1"
                    } grid gap-6 place-content-center`}
                  >
                    {riceSuggestions.map((disease) => (
                      <div
                        className="mt-4 text-center grid md:grid-cols-2 place-items-center gap-4"
                        key={disease.id}
                      >
                        <div className="">
                          <div className="flex items-center justify-center">
                            <p className="text-2xl font-bold">
                              {disease.name}:{" "}
                              {(disease.probability * 100).toPrecision(7)}%
                            </p>
                          </div>
                          <p className="my-2">Rice Plants with {disease.name}</p>
                          <div className="flex gap-2">
                            {disease.similar_images.map((image) => (
                              <div key={image.id}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={image.url}
                                  alt={image.citation}
                                  className="rounded-md"
                                />
                                <p className="my-4">
                                  Similarity:{" "}
                                  <span className="font-bold">
                                    {(image.similarity * 100).toPrecision(4)}%
                                  </span>
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-4">
                          <div>
                            <h3 className="text-center font-bold text-xl mb-1">
                              Description
                            </h3>
                            <p className="text-justify">
                              {disease.details.description}
                            </p>
                          </div>
                          <div>
                            <h3 className="text-center font-bold text-xl mb-1">
                              Treatment
                            </h3>
                            <div className="text-justify flex flex-col gap-2">
                              <p>
                                <span className="font-bold">Chemical:</span>{" "}
                                {disease.details.treatment.chemical}
                              </p>
                              <p>
                                <span className="font-bold">Biological:</span>{" "}
                                {disease.details.treatment.biological}
                              </p>
                            </div>
                          </div>
                          <div>
                            <h3 className="text-center font-bold text-xl mb-1">
                              Prevention
                            </h3>
                            <p className="text-justify">
                              {disease.details.treatment.prevention}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="text-center">
          <p className="text-2xl">Image is not a Plant</p>
          <p className="text-red-500 mt-1 text-lg">
            Please put the correct image and retry!
          </p>
        </div>
      )}
    </div>
  )
}
