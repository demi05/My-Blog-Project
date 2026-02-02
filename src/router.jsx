import { Suspense } from 'react';
import { 
  createRootRoute, 
  createRoute, 
  createRouter, 
  Outlet, 
  Link, 
  useParams,
  NotFoundRoute 
} from '@tanstack/react-router';
import { POSTS } from './data';


const ErrorComponent = ({ error }) => (
  <div className="p-4 bg-red-100 text-red-700 rounded-md">
    <h2 className="font-bold">Something went wrong!</h2>
    <p>{error.message}</p>
  </div>
);

const RootLayout = () => (
  <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
    <header className="bg-white border-b sticky top-0 z-10">
      <nav className="max-w-4xl mx-auto p-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-blue-600">MyBlog</Link>
        <Link to="/" className="hover:text-blue-500 [&.active]:font-bold">Home</Link>
      </nav>
    </header>
    
    <main className="max-w-4xl mx-auto p-6">
      <Suspense fallback={<div className="text-center py-10">Loading page...</div>}>
        <Outlet />
      </Suspense>
    </main>
  </div>
);

const HomePage = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-extrabold">Latest Stories</h1>
    <div className="grid gap-6">
      {POSTS.map((post) => (
        <article key={post.id} className="p-6 bg-white rounded-lg border shadow-sm hover:shadow-md transition">
          <h2 className="text-2xl font-bold text-gray-800">{post.title}</h2>
          <p className="text-gray-600 mt-2">{post.excerpt}</p>
          <Link 
            to="/post/$postId" 
            params={{ postId: post.id }}
            className="mt-4 inline-block text-blue-600 font-medium hover:underline"
          >
            Read full article →
          </Link>
        </article>
      ))}
    </div>
  </div>
);

const PostDetailPage = () => {
  const { postId } = useParams({ from: '/post/$postId' });
  
  const currentIndex = POSTS.findIndex((p) => p.id === postId);
  const post = POSTS[currentIndex];

  if (!post) {
    throw new Error("We couldn't find that specific post.");
  }

  const prevPost = POSTS[currentIndex - 1];
  const nextPost = POSTS[currentIndex + 1];

  return (
    <div className="bg-white p-8 rounded-lg border shadow-sm">
      <Link to="/" className="text-sm text-blue-600 mb-4 inline-block">← Back to Home</Link>
      
      <h1 className="text-4xl font-black text-gray-900">{post.title}</h1>
      
      <div className="mt-6 text-lg leading-relaxed text-gray-700">
        {post.content}
      </div>

      <div className="mt-12 pt-6 border-t flex justify-between items-center">
        {prevPost ? (
          <Link 
            to="/post/$postId" 
            params={{ postId: prevPost.id }}
            className="text-blue-600 hover:font-bold transition-all"
          >
            ← {prevPost.title}
          </Link>
        ) : (
          <span className="text-gray-400 text-sm italic">First Post</span>
        )}

        {nextPost ? (
          <Link 
            to="/post/$postId" 
            params={{ postId: nextPost.id }}
            className="text-blue-600 hover:font-bold transition-all text-right"
          >
            {nextPost.title} →
          </Link>
        ) : (
          <span className="text-gray-400 text-sm italic">Last Post</span>
        )}
      </div>
    </div>
  );
};

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'post/$postId',
  component: PostDetailPage,
  errorComponent: ErrorComponent, 
});

// 404 page fallback
const notFoundRoute = new NotFoundRoute({
  getParentRoute: () => rootRoute,
  component: () => (
    <div className="text-center py-20">
      <h1 className="text-6xl font-bold text-gray-300">404</h1>
      <p className="text-xl mt-4">Oops! This page doesn't exist.</p>
      <Link to="/" className="mt-6 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg">Go Home</Link>
    </div>
  ),
});

const routeTree = rootRoute.addChildren([indexRoute, postRoute]);
export const router = createRouter({ routeTree, notFoundRoute });