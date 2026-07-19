import { useHealth } from '../query/healthStack.ts'


export function RemoteHealth(){

    const query = useHealth()

    return(
        <section>
            <button
                type="button"
                onClick={() => query.refetch()}
                disabled={query.isFetching}
                >
                {
                    query.isFetching ? 
                        "Awaiting response..."
                        : "Not called yet"
                }
            </button>

            {query.isError && (<p>Backend error: {query.error.Message}</p>)}
            
            {query.data && (<p>Backend status: {query.data.status}</p>)}
        </section>
    )
}

