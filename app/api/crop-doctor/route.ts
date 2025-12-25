import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const image = formData.get("image") as File

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

    // Convert file to base64
    const arrayBuffer = await image.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64Image = buffer.toString("base64")

    const prompt =
      "Analyze this image of a crop/plant. 1. Identify the plant. 2. Identify any visible diseases, pests, or nutrient deficiencies. 3. If a problem is found, suggest organic and chemical treatments. 4. If the plant looks healthy, say so. Format the response with clear headings and bullet points. Keep it concise and helpful for a farmer."

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: image.type,
        },
      },
    ])

    const response = await result.response
    const text = response.text()

    return NextResponse.json({ analysis: text })
  } catch (error: any) {
    const isQuotaError = error?.message?.includes("quota") || error?.message?.includes("429")

    if (isQuotaError) {
      console.log("[v0] Gemini API quota exceeded for crop doctor")

      return NextResponse.json({
        analysis: `## AI Analysis Temporarily Unavailable

Due to high demand, AI-powered image analysis is currently unavailable. 

### General Crop Health Tips:

**Common Issues to Check:**
- **Yellowing Leaves**: May indicate nitrogen deficiency or overwatering
- **Brown Spots**: Could be fungal infection or pest damage
- **Wilting**: Check soil moisture and root health
- **Stunted Growth**: Consider nutrient deficiencies or soil pH issues

**Basic Actions:**
1. Inspect leaves (top and bottom) for pests or disease spots
2. Check soil moisture - avoid overwatering
3. Ensure proper sunlight exposure
4. Apply balanced NPK fertilizer if nutrients seem lacking
5. Remove and destroy any diseased plant parts

**When to Seek Expert Help:**
- Rapid spread of symptoms
- Unusual discoloration patterns
- Severe pest infestation
- Crop showing no improvement after basic treatment

*For accurate diagnosis, please consult with a local agricultural extension officer or plant pathologist.*`,
        isFallback: true,
        fallbackReason: "quota",
      })
    }

    console.error("Crop Doctor Error:", error)
    return NextResponse.json(
      {
        error: "Failed to analyze image. Please try again later.",
        isFallback: true,
        fallbackReason: "error",
      },
      { status: 500 },
    )
  }
}
