import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export default function PostCard({ post }) {
  const isOwner = Boolean(post.isOwner);
  const canDelete = isOwner && typeof post.onDelete === 'function';
  const authorLabel = isOwner
    ? 'You'
    : post.user_id
      ? `User ${post.user_id.slice(0, 8)}`
      : 'Unknown user';

  return (
    <article className="group rounded-xl border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-wide text-gray-500">{formatDate(post.created_at)}</p>
        <span className="rounded-full border border-gray-200 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-gray-600">
          {authorLabel}
        </span>
      </div>
      <h2 className="mb-3 text-xl font-semibold tracking-tight text-black group-hover:text-gray-700">
        {post.title}
      </h2>
      <p className="clamp-4 text-sm leading-7 text-gray-700">{post.content}</p>
      <div className="mt-5 flex items-center gap-4">
        <Link
          to={`/post/${post.id}`}
          className="inline-block text-sm font-medium text-black underline decoration-gray-300 underline-offset-4 transition hover:decoration-black"
        >
          Read more
        </Link>
        {isOwner ? (
          <Link
            to={`/user/edit/${post.id}`}
            className="inline-block text-sm font-medium text-gray-700 underline decoration-gray-300 underline-offset-4 transition hover:text-black hover:decoration-black"
          >
            Edit
          </Link>
        ) : null}
        {canDelete ? (
          <button
            type="button"
            onClick={() => post.onDelete(post)}
            disabled={Boolean(post.deleting)}
            className="inline-flex items-center gap-1 text-sm font-medium text-gray-700 underline decoration-gray-300 underline-offset-4 transition hover:text-black hover:decoration-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {post.deleting ? 'Deleting...' : 'Delete'}
          </button>
        ) : null}
      </div>
    </article>
  );
}
