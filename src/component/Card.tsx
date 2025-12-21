// Card.tsx
import Share from '../icons/Share'
import Trash from '../icons/Trash'
import Embed from './Embed'
import toast from 'react-hot-toast'
import axios from 'axios'
import { FileTextIcon, ImageIcon, InstagramIcon, StickyNoteIcon, TwitterIcon, UploadIcon, YoutubeIcon } from 'lucide-react'
import { useLocation } from 'react-router-dom'

interface CardProps {
  contentId: any,
  category: 'link' | 'note' | 'upload',
  type: 'image' | 'youtube' | 'tweet' | 'instagram' | 'doc' | 'note' | 'upload',
  title: string,
  link?: string,
  tags?: string[],
  date: string,
  content?: string
}

const getIcon = (type: string) => {
  switch (type) {
    case 'image':
      return <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 mr-1 sm:mr-2 flex-shrink-0" />;
    case 'youtube':
      return <YoutubeIcon className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mr-1 sm:mr-2 flex-shrink-0" />;
    case 'tweet':
      return <TwitterIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 mr-1 sm:mr-2 flex-shrink-0" />;
    case 'instagram':
      return <InstagramIcon className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 mr-1 sm:mr-2 flex-shrink-0" />;
    case 'doc':
      return <FileTextIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mr-1 sm:mr-2 flex-shrink-0" />;
    case 'note':
      return <StickyNoteIcon className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600 mr-1 sm:mr-2 flex-shrink-0" />;
    case 'upload':
      return <UploadIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 mr-1 sm:mr-2 flex-shrink-0" />;
    default:
      return null;
  }
};

const Card = (props: CardProps) => {
  const apiKey = import.meta.env.VITE_API_KEY;
  const location = useLocation()
  
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(props.link || "")
      toast.success('Link Copied')
    } catch (e) {
      console.log(e)
      toast.error('Unable to copy link')
    }
  }

  const deleteContent = async () => {
    let url;
    if (props.category === "note") url = `${apiKey}/note/delete/`;
    if (props.category === "link") url = `${apiKey}/content/delete/`;
    if (props.category === "upload") url = `${apiKey}/upload/delete/`;

    const promise = axios.delete(url + props.contentId, { withCredentials: true });

    toast.promise(promise, {
      loading: 'Deleting...',
      success: 'Deleted successfully',
      error: (err) => err?.response?.data?.message || 'Something went wrong',
    });

    try {
      await promise;
      window.location.reload();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className='flex flex-col bg-white shadow-lg border border-gray-200 rounded-xl overflow-hidden w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl mx-auto'>
      {/* Header */}
      <div className='flex justify-between items-center p-3 sm:p-4 border-b border-gray-100'>
        {/* Title with icon */}
        <div className="flex items-center overflow-hidden flex-1 min-w-0">
          {getIcon(props.type)}
          <div className="overflow-hidden flex-1">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 truncate">
              {props.title}
            </h3>
          </div>
        </div>

        {/* Action buttons */}
        <div className='flex gap-1 ml-2 shrink-0'>
          {props.link && (
            <button
              onClick={copyLink}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Share"
            >
              <Share  />
            </button>
          )}
          {!location.pathname.startsWith("/share") && (
            <button
              onClick={deleteContent}
              className="p-1.5 sm:p-2 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash  />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 p-3 sm:p-4 md:p-6'>
        <Embed
          content={props.content}
          type={props.type}
          link={
            props.type === "tweet"
              ? props.link?.replace("x.com", "twitter.com")
              : props.link
          }
        />
      </div>

      {/* Footer */}
      <div className='px-3 pb-3 sm:px-4 sm:pb-4 md:px-6 md:pb-6 space-y-2 sm:space-y-3'>
        {props.tags && props.tags.length > 0 && (
          <div className='flex flex-wrap gap-1 sm:gap-2'>
            {props.tags.map((tag, index) => (
              <span
                key={index}
                className='inline-flex items-center px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium bg-purple-100 text-purple-700'
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        <div className='text-gray-500 text-xs sm:text-sm'>
          Added on {props.date}
        </div>
      </div>
    </div>
  );
}

export default Card