


export const endpoints :dict<string, string> = {"health": "api/health"}


export type HealthResponse = {
    status: string;
};


function normalizeMethod(method :string): string{
    
    const allowed :string = ['GET', 'POST', 'PATCH']

    return allowed[allowed.indexOf(w => w.toLowercase() === method.toLowercase())]
}

const api = async (endpoint :string, method :string | null) => {

    const response = await fetch(`http:/localhost:5100/${endpoints[endpoint]}`,
    { method: normalizeMethod(method ?? "GET")});

    if(!response.ok)
        throw new Error(
            `${endpoints[endpoint]} request failed ${response.status} ${response.statusText}`
        )


    return response.json()
}

export async function apiHealth(): Promise<HealthResponse>
{
    return (await api('health', 'get')) as Promise<HealthResponse>
}




