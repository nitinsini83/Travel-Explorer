import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { AuthContext } from '../context/AuthContext';
import PostModal from '../components/PostModal';

export default function PostPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useContext(AuthContext);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setOpen(true);
  }, [id]);

  return (
    <Layout>
      <main className="pt-20 pb-24 px-4 md:px-8">
        <PostModal
          isOpen={open}
          postId={id}
          currentUserId={user?._id || user?.id}
          onClose={() => {
            setOpen(false);
            nav(-1);
          }}
        />
      </main>
    </Layout>
  );
}

