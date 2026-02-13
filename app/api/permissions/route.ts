import dbConnect from "@/lib/db";
import { PermissionModel } from "@/models/Permissions";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        await dbConnect()
        const body = await req.json()
        const code = body.code ?? ""
        const name = body.name ?? ""
        const category = body.category ?? ""
        const description = body.description ?? ""

        if (!code || !name || !category) {
            return NextResponse.json({error: "Code, name, and category are required"})
        }

        const permission = await PermissionModel.create({
            code,
            name,
            category,
            description,
        })

        return NextResponse.json({permission})

    } catch (error) {
        return NextResponse.json({error})
    }
}