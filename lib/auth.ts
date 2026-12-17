import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "../prisma"; 
import { getEnabledCategories } from "node:trace_events";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", 
    }),

    emailAndPassword: {
        enabled: true
    },

    user:{
        fields: {
            name: "username",
            image: "profilePictureUrl"
        },

        additionalFields: {

            accountType: {
                type: ["LISTENER", "ARTIST"],
                required: true
            }
        }
    },  
    
    advanced:{
        database:{
            generateId: "serial"
        }
    }
});