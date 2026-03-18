import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import PostForm from '../components/PostForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { supabase } from '../lib/supabase';

export default function UserPostFormPage({ mode = 'create' }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(mode === 'edit');

  useEffect(() => {
    if (mode !== 'edit') {
      return;
    }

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
  }, [id, mode]);

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight text-black">
        {mode === 'edit' ? 'Edit Post' : 'Create New Post'}
      </h1>

      {loading ? (
        <LoadingSpinner label="Loading post data..." />
      ) : mode === 'edit' && !post ? (
        <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600">
          Could not load post.
        </p>
      ) : (
        <PostForm mode={mode} initialPost={post} />
      )}
    </section>
  );
}
