import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let productName = "";
  try {
    const body = await request.json();
    productName = body.productName;

    if (!productName) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_actual_api_key_here') {
      // Fallback if no API key is provided, or for testing
      return NextResponse.json({ 
        description: `Experience the finest quality ${productName}, freshly sourced and carefully selected for you. Perfect for daily use, offering excellent taste and nutritional benefits straight from the farm to your table.` 
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `Write a short, engaging, and professional e-commerce product description for a grocery/farm product named "${productName}". Keep it strictly to 2-3 sentences, appealing to customers looking for fresh, quality items. Do not include quotes around the text.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ description: text.trim().replace(/^["']|["']$/g, '') });
  } catch (error) {
    console.error("AI Generation Error:", error);
    // Give a neat fallback so the app works even if the API Key is invalid or expired
    return NextResponse.json({ 
      description: productName 
        ? `Delicious and fresh ${productName}, hand-picked just for you. Great flavor and packed with natural goodness.`
        : 'Delicious and fresh farming goods, hand-picked just for you.'
    });
  }
}
