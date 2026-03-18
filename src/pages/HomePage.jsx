import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  function matchesSearch(post) {
    if (!searchTerm.trim()) {
      return true;
    }

    const haystack = `${post.title || ''} ${post.content || ''}`.toLowerCase();
    return haystack.includes(searchTerm.toLowerCase());
  }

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

  const myPosts = useMemo(() => {
    if (!user?.id) {
      return [];
    }

    return posts.filter((post) => post.user_id === user.id && matchesSearch(post));
  }, [posts, user?.id, searchTerm]);

  const feedPosts = useMemo(() => {
    if (!user?.id) {
      return posts.filter(matchesSearch);
    }

    return posts.filter((post) => post.user_id !== user.id && matchesSearch(post));
  }, [posts, user?.id, searchTerm]);

  useEffect(() => {
    async function fetchPosts() {
      const { data, error } = await supabase
        .from('posts')
        .select('id, created_at, title, content, user_id, image_url, video_url, audio_url')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error(error.message);
      } else {
        setPosts(data ?? []);
      }

      setLoading(false);
    }

    fetchPosts();
  }, []);

  async function removeMediaFile(post) {
    const mediaUrl = post.image_url || post.video_url || post.audio_url;
    const path = getStoragePathFromPublicUrl(mediaUrl);

    if (!path) {
      return;
    }

    const { error } = await supabase.storage.from('blog-media').remove([path]);

    if (error) {
      console.warn('Could not delete media file:', error.message);
    }
  }

  async function handleDeletePost(post) {
    const confirmed = window.confirm(`Delete post \"${post.title}\"?`);
    if (!confirmed) {
      return;
    }

    setDeletingId(post.id);

    const { error } = await supabase.from('posts').delete().eq('id', post.id);

    if (error) {
      toast.error(error.message);
      setDeletingId(null);
      return;
    }

    await removeMediaFile(post);
    setPosts((current) => current.filter((item) => item.id !== post.id));
    toast.success('Post deleted');
    setDeletingId(null);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    setSearchTerm(searchInput.trim());
  }

  function clearSearch() {
    setSearchInput('');
    setSearchTerm('');
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-black sm:text-4xl">Latest Writing</h1>
        <p className="mt-2 max-w-prose text-sm leading-7 text-gray-600">
          A minimalist collection of notes, thoughts, and long-form posts.
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by title or content"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-black"
        />
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2.5 text-sm text-white transition hover:bg-gray-800"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
          {searchTerm ? (
            <button
              type="button"
              onClick={clearSearch}
              className="rounded-md border border-gray-300 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100"
            >
              Clear
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Fetching posts..." />
      ) : (
        <>
          {user ? (
            <section className="mb-10">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-black">My Posts</h2>
                  <p className="text-sm text-gray-600">Your published entries.</p>
                </div>
                <Link
                  to="/user/new"
                  className="rounded-md bg-black px-3 py-2 text-sm text-white transition hover:bg-gray-800"
                >
                  New Post
                </Link>
              </div>

              {myPosts.length ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {myPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={{
                        ...post,
                        isOwner: true,
                        deleting: deletingId === post.id,
                        onDelete: handleDeletePost
                      }}
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600">
                  You have no posts yet.
                </p>
              )}
            </section>
          ) : null}

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-semibold tracking-tight text-black">Community Posts</h2>
              <p className="text-sm text-gray-600">Posts from everyone in the community.</p>
            </div>

            {feedPosts.length ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {feedPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600">
                {user ? 'No posts from other users yet.' : 'No posts yet.'}
              </p>
            )}
          </section>
        </>
      )}
    </section>
  );
}
