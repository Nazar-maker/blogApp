import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export default function PostPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  function getStoragePathFromPublicUrl(url) {
    if (!url) {
      return null;
    }

    try {
      const parsed = new URL(url);
      const marker = '/storage/v1/object/public/blog-media/';
      const markerIndex = parsed.pathname.indexOf(marker);

      if (markerIndex === -1) {
        return null;
      }

      return decodeURIComponent(parsed.pathname.slice(markerIndex + marker.length));
    } catch {
      return null;
    }
  }

  useEffect(() => {
    async function fetchPost() {
      const { data, error } = await supabase.from('posts').select('*').eq('id', id).single();

      if (error) {
        toast.error(error.message);
      } else {
        setPost(data);
      }

      setLoading(false);
    }

    fetchPost();
  }, [id]);

  async function removeMediaFile() {
    const mediaUrl = post?.image_url || post?.video_url || post?.audio_url;
    const path = getStoragePathFromPublicUrl(mediaUrl);

    if (!path) {
      return;
    }

    const { error } = await supabase.storage.from('blog-media').remove([path]);

    if (error) {
      console.warn('Could not delete media file:', error.message);
    }
  }

  async function handleDelete() {
    if (!post) {
      return;
    }

    const confirmed = window.confirm(`Delete post \"${post.title}\"?`);
    if (!confirmed) {
      return;
    }

    setDeleting(true);

    const { error } = await supabase.from('posts').delete().eq('id', post.id);

    if (error) {
      toast.error(error.message);
      setDeleting(false);
      return;
    }

    await removeMediaFile();
    toast.success('Post deleted');
    navigate('/');
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <LoadingSpinner label="Loading post..." />
      </section>
    );
  }

  if (!post) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600">
          Post not found.
        </p>
      </section>
    );
  }

  const isOwner = Boolean(user?.id && post.user_id === user.id);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-3 text-sm text-gray-500">{formatDate(post.created_at)}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-black sm:text-4xl">{post.title}</h1>

      {isOwner ? (
        <div className="mt-4 flex items-center gap-3">
          <Link
            to={`/user/edit/${post.id}`}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 transition hover:border-black hover:text-black disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ) : null}

      {post.image_url ? (
        <img
          src={post.image_url}
          alt={post.title}
          className="mt-8 w-full rounded-xl border border-gray-200 object-cover"
        />
      ) : null}

      {post.video_url ? (
        <video src={post.video_url} controls className="mt-8 w-full rounded-xl border border-gray-200" />
      ) : null}

      {post.audio_url ? (
        <audio src={post.audio_url} controls className="mt-8 w-full" />
      ) : null}

      <div className="content-body mt-8 max-w-prose whitespace-pre-wrap text-[17px] leading-8 text-gray-800">
        {post.content}
      </div>
    </article>
  );
}
