import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

function buildFilePath(userId, file) {
  const extension = file.name.split('.').pop() ?? 'bin';
  return `${userId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
}

function determineMediaFields(file) {
  if (file.type.startsWith('image/')) {
    return { image_url: null, video_url: null, audio_url: null, target: 'image_url' };
  }

  if (file.type.startsWith('video/')) {
    return { image_url: null, video_url: null, audio_url: null, target: 'video_url' };
  }

  if (file.type.startsWith('audio/')) {
    return { image_url: null, video_url: null, audio_url: null, target: 'audio_url' };
  }

  return null;
}

function getFriendlyUploadError(error) {
  const message = (error?.message || '').toLowerCase();

  if (message.includes('row-level security')) {
    return 'Upload blocked by storage permissions. Please configure blog-media storage policies for authenticated users.';
  }

  if (message.includes('bucket not found')) {
    return 'Storage bucket "blog-media" was not found. Create it in Supabase Storage first.';
  }

  if (message.includes('mime type') || message.includes('invalid')) {
    return 'This file type is not allowed by storage settings. Try a different file type.';
  }

  return error?.message || 'Upload failed.';
}

export default function PostForm({ initialPost = null, mode = 'create' }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function uploadSelectedFile(selectedFile) {
    const mediaTemplate = determineMediaFields(selectedFile);

    if (!mediaTemplate) {
      throw new Error('Unsupported media type. Use image, video, or audio files.');
    }

    const filePath = buildFilePath(user.id, selectedFile);

    const { error: uploadError } = await supabase.storage
      .from('blog-media')
      .upload(filePath, selectedFile, { upsert: false });

    if (uploadError) {
      throw new Error(getFriendlyUploadError(uploadError));
    }

    const {
      data: { publicUrl }
    } = supabase.storage.from('blog-media').getPublicUrl(filePath);

    if (!publicUrl) {
      throw new Error('Could not resolve uploaded file URL.');
    }

    return {
      image_url: mediaTemplate.target === 'image_url' ? publicUrl : null,
      video_url: mediaTemplate.target === 'video_url' ? publicUrl : null,
      audio_url: mediaTemplate.target === 'audio_url' ? publicUrl : null
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required.');
      return;
    }

    if (!user) {
      toast.error('Please log in first.');
      return;
    }

    setSubmitting(true);

    try {
      let mediaPayload = {
        image_url: initialPost?.image_url ?? null,
        video_url: initialPost?.video_url ?? null,
        audio_url: initialPost?.audio_url ?? null
      };

      if (file) {
        mediaPayload = await uploadSelectedFile(file);
      }

      const payload = {
        title: title.trim(),
        content: content.trim(),
        user_id: user.id,
        ...mediaPayload
      };

      if (mode === 'edit' && initialPost?.id) {
        const { error } = await supabase.from('posts').update(payload).eq('id', initialPost.id);

        if (error) {
          throw new Error(error.message);
        }

        toast.success('Post updated!');
        navigate('/');
        return;
      }

      const { error } = await supabase.from('posts').insert(payload);

      if (error) {
        throw new Error(error.message);
      }

      toast.success('Post saved!');
      navigate('/');
    } catch (error) {
      toast.error(error.message ?? 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-2 block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-black"
          placeholder="Write a concise, descriptive title"
          required
        />
      </div>

      <div>
        <label htmlFor="content" className="mb-2 block text-sm font-medium text-gray-700">
          Content
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="min-h-[260px] w-full rounded-lg border border-gray-300 px-4 py-3 text-sm leading-7 outline-none transition focus:border-black"
          placeholder="Tell your story..."
          required
        />
      </div>

      <div>
        <label htmlFor="media" className="mb-2 block text-sm font-medium text-gray-700">
          Media (image/video/audio)
        </label>
        <input
          id="media"
          type="file"
          accept="image/*,video/*,audio/*"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="block w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-black file:px-3 file:py-2 file:text-sm file:text-white hover:file:bg-gray-800"
        />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-black px-4 py-2.5 text-sm text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {submitting ? 'Saving...' : mode === 'edit' ? 'Update Post' : 'Create Post'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full rounded-md border border-gray-300 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100 sm:w-auto"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
