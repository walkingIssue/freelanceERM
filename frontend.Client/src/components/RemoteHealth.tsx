import { useHealth } from '../query/healthStack.ts'


export function RemoteHealth(){

    const query = useHealth()

    return(
        <section>
            <button
                type="button"
                onClick={() => query.refetch()}
                disabled={query.isFetching}
                className="counter"
                >
                {
                    query.isFetching ? 
                        "Awaiting response..."
                        : "Not called yet"
                }
            </button>

            {query.isSuccess && (<p> Health checks out </p>)}

            {query.isError && (<p>Backend error: {query.error.Message} </p>)}
            
            {query.isSuccess && query.data && (<p>Backend status: {query.data.status}</p>)}
        </section>
    )
}

