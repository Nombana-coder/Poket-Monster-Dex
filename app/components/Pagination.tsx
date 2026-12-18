import Link from "next/link";

export default function Pagination({ 
    current,
    totalPages,
}: {
    current: number;
    totalPages: number;
}) {
    return (
        <nav className="flex items-center justify-center mt-8 gap-4">
            {current > 1 ? (
                <Link href={`/?page=${current - 1}`}>← Previous</Link>
            ) : (
                <span className="opactity-40">← Previous</span>
            )}

            <span>
                page {current} of {totalPages}
            </span>

            {current < totalPages ? (
                <Link href={`/?page=${current + 1}`}>Next →</Link>
            ) : (
                <span className="opacity-40">Next →</span>
            )}
        </nav>
    )
}
