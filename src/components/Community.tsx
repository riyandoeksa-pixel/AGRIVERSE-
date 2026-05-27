import React, { useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  ThumbsUp, 
  Share2, 
  Plus, 
  MoreVertical, 
  AlertCircle,
  Lightbulb,
  Search,
  Filter,
  CheckCircle2,
  ChevronLeft,
  Flag,
  Shield,
  Trash2,
  Check,
  X,
  EyeOff,
  Globe2,
  MapPin,
  BadgeCheck,
  PlayCircle,
  MessageCircle,
  UserPlus,
  Send,
  Image as ImageIcon,
  Video,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CommunityProps {
  onBack?: () => void;
}

export default function Community({ onBack }: CommunityProps) {
  const [activeFilter, setActiveFilter] = useState('All Discussions');
  const [locationScope, setLocationScope] = useState<'local' | 'global'>('local');
  const [isAdminView, setIsAdminView] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [createPostType, setCreatePostType] = useState<'text' | 'photo' | 'video'>('text');
  const [reportedIds, setReportedIds] = useState<string[]>([]);
  const [reports, setReports] = useState<any[]>([
    { id: '1', postId: 'post-101', reason: 'Spam', user: 'Farmer Bob', time: '10m ago' },
    { id: '2', postId: 'post-102', reason: 'Harassment', user: 'Organic Alice', time: '1h ago' }
  ]);

  const handleReport = (postId: string, reason: string) => {
    if (!reportedIds.includes(postId)) {
      setReportedIds([...reportedIds, postId]);
      // Mock report creation
      setReports(prev => [...prev, { 
        id: Math.random().toString(), 
        postId, 
        reason: reason, 
        user: 'Current User', 
        time: 'Just now' 
      }]);
    }
  };

  const removeReport = (reportId: string) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 hover:bg-surface-container rounded-full md:hidden">
              <ChevronLeft size={24} />
            </button>
          )}
          <div>
            <h2 className="headline-md text-on-surface">Community Feed</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-on-surface-variant flex items-center gap-1 bg-surface-container px-2 py-1 rounded-md">
                <MapPin size={12} className="text-primary" /> Sector 4 (Local)
              </span>
              {isAdminView && <span className="label-caps text-[9px] text-primary font-black bg-primary/10 px-2 py-0.5 rounded-md">ADMIN CONTROL ACTIVE</span>}
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-surface-container-low p-1 rounded-xl border border-surface-variant">
            <button
              onClick={() => setLocationScope('local')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                locationScope === 'local' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <MapPin size={14} /> Local
            </button>
            <button
              onClick={() => setLocationScope('global')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                locationScope === 'global' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Globe2 size={14} /> Global
            </button>
          </div>
          
          <button 
            onClick={() => setShowMessages(!showMessages)}
            className="p-2.5 rounded-xl bg-white text-on-surface-variant border border-outline-variant hover:border-primary/50 relative"
          >
            <MessageCircle size={20} />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full border-2 border-white"></span>
          </button>

          <button 
            onClick={() => setIsAdminView(!isAdminView)}
            className={`p-2.5 rounded-xl transition-all border ${
              isAdminView 
                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                : 'bg-white text-on-surface-variant border-outline-variant hover:border-primary/50'
            }`}
            title="Toggle Moderation View"
          >
            <Shield size={20} />
          </button>
          <button 
            onClick={() => setShowCreatePost(true)}
            className="bg-primary text-white px-4 py-2.5 rounded-xl label-caps text-[11px] flex items-center gap-2 hover:bg-primary-container transition-all shadow-md shadow-primary/20"
          >
            <Plus size={18} />
            Create Post
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isAdminView ? (
          <motion.div 
            key="admin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="agri-card bg-amber-50 border-amber-200">
               <div className="flex items-center gap-3 text-amber-900 mb-4">
                 <Shield size={20} />
                 <h3 className="font-black label-caps text-xs">Moderation Queue ({reports.length})</h3>
               </div>
               
               <div className="space-y-3">
                 {reports.length === 0 ? (
                   <div className="py-8 text-center text-amber-700/50">
                     <CheckCircle2 size={32} className="mx-auto mb-2 opacity-30" />
                     <p className="text-sm font-bold">Queue Clear. No pending reports.</p>
                   </div>
                 ) : (
                   reports.map(report => (
                     <div key={report.id} className="bg-white border text-sm border-amber-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-error/10 text-error rounded-lg flex items-center justify-center shrink-0">
                            <Flag size={16} />
                          </div>
                          <div>
                            <p className="font-black text-on-surface">Post ID: {report.postId}</p>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              Flagged as <span className="font-bold text-error">{report.reason}</span> by {report.user} • {report.time}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                           <button 
                             onClick={() => removeReport(report.id)}
                             className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-emerald-500 text-white rounded-xl font-bold text-xs hover:bg-emerald-600 transition-colors"
                           >
                             <Check size={14} /> DISMISS
                           </button>
                           <button 
                             onClick={() => removeReport(report.id)}
                             className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-error text-white rounded-xl font-bold text-xs hover:bg-error/90 transition-colors"
                           >
                             <Trash2 size={14} /> REMOVE
                           </button>
                        </div>
                     </div>
                   ))
                 )}
               </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="feed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 flex overflow-x-auto gap-2 pb-2 hide-scrollbar no-scrollbar items-center">
                {['All Discussions', 'Fresh Market', 'Market Items', 'Pests', 'Irrigation', 'Tips', 'Equipment'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-5 py-2 rounded-full label-caps text-[10px] whitespace-nowrap transition-all border shadow-sm ${
                      activeFilter === filter 
                        ? 'bg-primary text-white border-transparent' 
                        : 'bg-white text-on-surface-variant border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                <input 
                  type="text" 
                  placeholder="Search discussions..." 
                  className="w-full sm:w-64 bg-white border border-outline-variant pl-10 pr-4 py-2 rounded-xl text-sm focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            {/* Feed Container */}
            <div className="space-y-6">
              {/* Post Card 1 */}
              <PostCard 
                id="post-1"
                author="Sarah Jenkins"
                initials="SJ"
                time="2 hours ago"
                category="Irrigation"
                content="Just completed the installation of pressure-compensating drip lines across Sector 4. The initial flow readings are highly consistent, even on the mild incline. Has anyone established a baseline for maintenance cycles on these newer emitters?"
                image="https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=1200"
                likes={24}
                comments={5}
                onReport={(reason: string) => handleReport('post-1', reason)}
                isReported={reportedIds.includes('post-1')}
                isVerified={true}
                verifiedRole="Certified Farmer"
              />

              {/* Post Card 1.5 (Market Integration) */}
              <PostCard 
                id="post-101"
                author="John Miller"
                initials="JM"
                time="4 hours ago"
                category="Market Items"
                isMarket
                content="Listed my heavy duty tiller in the Marketplace today. It's been a workhorse for the last two seasons but I'm moving to a larger model. Open to trades for solar panels or high-capacity batteries if anyone from the community is interested!"
                image="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&q=80&w=1200"
                likes={18}
                comments={7}
                marketItem={{
                  name: 'Heavy Duty Tiller',
                  price: '$150.00'
                }}
                onReport={(reason: string) => handleReport('post-101', reason)}
                isReported={reportedIds.includes('post-101')}
                isVerified={true}
                verifiedRole="Verified Farmer"
              />

              {/* Post Card 1.7 (Consumer Direct Sale) */}
              <PostCard 
                id="post-102"
                author="Maria Gomez"
                initials="MG"
                time="1 hour ago"
                category="Fresh Market"
                isMarket
                content="Just finished harvesting the first batch of Heritage Tomatoes today! They're absolutely stunning this season. Visit the Marketplace to grab a box, or come by Sector 1 if you're in the neighborhood!"
                video={{
                  thumbnail: "https://images.unsplash.com/photo-1592841200222-421714fc7504?auto=format&fit=crop&q=80&w=1200"
                }}
                likes={42}
                comments={12}
                marketItem={{
                  name: 'Heritage Tomato Box',
                  price: '$18.50'
                }}
                onReport={(reason: string) => handleReport('post-102', reason)}
                isReported={reportedIds.includes('post-102')}
              />

              {/* Post Card 2 (Alert) */}
              <PostCard 
                id="post-2"
                author="Dr. David Chen"
                initials="DC"
                time="5 hours ago"
                category="Pests"
                isAlert
                content="Early warning for the north valley quadrant: Routine sweep identified early-stage aphid clusters on the underside of lower canopy tomato leaves. Count is low but spreading. Initiating localized neem oil application today. Recommend checking your border rows immediately."
                likes={42}
                comments={12}
                onReport={(reason: string) => handleReport('post-2', reason)}
                isReported={reportedIds.includes('post-2')}
                isVerified={true}
                verifiedRole="Agronomist Expert"
              />

              {/* Post Card 3 (Tip) */}
              <PostCard 
                id="post-3"
                author="Maria Rodriguez"
                initials="MR"
                time="Yesterday"
                category="Tips"
                isTip
                content="Quick calibration tip: If your soil moisture sensors are giving erratic readings after heavy rainfall, ensure the sensor heads aren't sitting in localized micro-depressions. Re-seating them just 2 inches higher relative to the surrounding grade often stabilizes the data curve overnight."
                likes={89}
                comments={4}
                likedByMe
                onReport={(reason: string) => handleReport('post-3', reason)}
                isReported={reportedIds.includes('post-3')}
                isVerified={true}
                verifiedRole="Researcher"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Post Overlay */}
      <AnimatePresence>
        {showCreatePost && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreatePost(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              >
                <div className="flex items-center justify-between p-4 border-b border-outline-variant bg-surface-container-lowest">
                  <h3 className="font-bold text-lg text-on-surface flex items-center gap-2">
                    <FileText size={20} className="text-primary" /> Create New Post
                  </h3>
                  <button 
                    onClick={() => setShowCreatePost(false)}
                    className="p-2 bg-surface-variant hover:bg-surface-variant/80 transition-colors rounded-full text-on-surface-variant"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-4 space-y-4">
                   <div className="flex items-center gap-3 bg-surface-container-low p-1 rounded-xl border border-outline-variant">
                     <button
                       onClick={() => setCreatePostType('text')}
                       className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${createPostType === 'text' ? 'bg-white shadow text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                     >
                       <FileText size={16} /> Article/Post
                     </button>
                     <button
                       onClick={() => setCreatePostType('photo')}
                       className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${createPostType === 'photo' ? 'bg-white shadow text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                     >
                       <ImageIcon size={16} /> Photo
                     </button>
                     <button
                       onClick={() => setCreatePostType('video')}
                       className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${createPostType === 'video' ? 'bg-white shadow text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                     >
                       <Video size={16} /> Video
                     </button>
                   </div>
                   
                   <div>
                     <textarea
                       placeholder={
                         createPostType === 'text' ? "What's on your mind? Share an article or farm update..." :
                         createPostType === 'photo' ? "Add a caption for your photo..." :
                         "Describe your video..."
                       }
                       className="w-full h-32 p-4 bg-surface-container-lowest border border-outline-variant rounded-xl resize-none focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                     ></textarea>
                   </div>
                   
                   {createPostType !== 'text' && (
                     <div className="w-full h-32 border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center gap-2 text-on-surface-variant bg-surface-container-lowest hover:bg-surface-container-low transition-colors cursor-pointer">
                        {createPostType === 'photo' ? <ImageIcon size={32} className="opacity-50" /> : <Video size={32} className="opacity-50" />}
                        <span className="text-sm font-bold">Click to upload {createPostType === 'photo' ? 'photo' : 'video'}</span>
                        <span className="text-[10px] label-caps">Max file size: {createPostType === 'photo' ? '5MB' : '50MB'}</span>
                     </div>
                   )}
                </div>
                
                <div className="p-4 border-t border-outline-variant bg-surface-container-lowest flex justify-end gap-3">
                  <button 
                    onClick={() => setShowCreatePost(false)}
                    className="px-5 py-2 rounded-xl text-sm font-bold text-on-surface-variant hover:bg-surface-container transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => setShowCreatePost(false)}
                    className="px-6 py-2 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary-container hover:text-on-primary-container transition-all"
                  >
                    Post to Community
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Chat / Direct Messages Overlay */}
      <AnimatePresence>
        {showMessages && (
          <>
            {/* Backdrop for mobile */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMessages(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40 sm:hidden"
            />
            {/* Slide-out Panel */}
            <motion.div 
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className="fixed right-0 top-0 sm:top-auto sm:bottom-6 sm:right-6 sm:w-[400px] w-full h-full sm:h-[600px] sm:max-h-[85vh] bg-surface flex flex-col sm:rounded-[2rem] shadow-2xl border border-outline-variant z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between p-5 bg-primary text-white relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="flex items-center gap-4 relative z-10">
                  <div className="bg-white/20 p-2.5 rounded-2xl backdrop-blur-sm">
                    <MessageCircle size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">Messages</h3>
                    <p className="text-[10px] uppercase font-black tracking-widest text-white/80 mt-0.5">Connect & Consult</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowMessages(false)}
                  className="p-2 bg-white/10 hover:bg-white/20 transition-colors rounded-xl relative z-10"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex bg-surface-container border-b border-outline-variant">
                <button className="flex-1 py-3.5 text-sm font-bold text-primary border-b-2 border-primary">Chats</button>
                <button className="flex-1 py-3.5 text-sm font-bold text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center gap-2">
                  <UserPlus size={16} /> Connections
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 bg-surface-container-lowest">
                {/* Chat Item */}
                <button className="w-full flex gap-3 p-3 rounded-2xl hover:bg-surface-container transition-all text-left group">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center font-bold text-lg relative z-10 border-[3px] border-surface-container-lowest">
                      DC
                    </div>
                    <div className="absolute right-0 bottom-0 w-4 h-4 bg-emerald-500 rounded-full border-[3px] border-surface-container-lowest z-20"></div>
                  </div>
                  <div className="flex-1 pt-1 overflow-hidden">
                    <div className="flex justify-between items-start mb-0.5">
                      <h4 className="font-bold text-[15px] text-on-surface group-hover:text-primary transition-colors flex items-center gap-1">
                        Dr. David Chen
                        <BadgeCheck size={14} className="text-primary fill-primary/10" />
                      </h4>
                      <span className="text-[11px] text-on-surface-variant font-bold shrink-0">2m ago</span>
                    </div>
                    <p className="text-sm text-on-surface-variant truncate">I'd recommend adjusting the nitrogen base before rotating crops there.</p>
                  </div>
                </button>

                {/* Chat Item */}
                <button className="w-full flex gap-3 p-3 rounded-2xl hover:bg-surface-container transition-all text-left group">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-bold text-lg relative z-10 border-[3px] border-surface-container-lowest">
                      MR
                    </div>
                  </div>
                  <div className="flex-1 pt-1 overflow-hidden">
                    <div className="flex justify-between items-start mb-0.5">
                      <h4 className="font-bold text-[15px] text-on-surface group-hover:text-primary transition-colors flex items-center gap-1">
                        Maria Rodriguez
                        <BadgeCheck size={14} className="text-primary fill-primary/10" />
                      </h4>
                      <span className="text-[11px] text-on-surface-variant font-bold shrink-0">Yesterday</span>
                    </div>
                    <p className="text-sm text-on-surface-variant truncate">Thanks for the tip on the soil moisture sensors, it worked perfectly!</p>
                  </div>
                </button>
                
                {/* Chat Item */}
                <button className="w-full flex gap-3 p-3 rounded-2xl hover:bg-surface-container transition-all text-left group opacity-75">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 bg-stone-200 text-stone-700 rounded-full flex items-center justify-center font-bold text-lg relative z-10 border-[3px] border-surface-container-lowest">
                      JM
                    </div>
                  </div>
                  <div className="flex-1 pt-1 overflow-hidden">
                    <div className="flex justify-between items-start mb-0.5">
                      <h4 className="font-bold text-[15px] text-on-surface group-hover:text-primary transition-colors">
                        John Miller
                      </h4>
                      <span className="text-[11px] text-on-surface-variant font-bold shrink-0">Mon</span>
                    </div>
                    <p className="text-sm text-on-surface-variant truncate">Are you going to the regional cooperative meetup next week?</p>
                  </div>
                </button>
                
                {/* Add Friend/Connect prompt */}
                 <div className="mt-8 px-6 pb-6 text-center">
                    <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                       <UserPlus size={28} />
                    </div>
                    <h4 className="font-bold text-on-surface text-[15px] mb-2">Find Friends</h4>
                    <p className="text-sm text-on-surface-variant mb-5 opacity-90">Connect with researchers, buyers, and experienced farmers globally to expand your network.</p>
                    <button className="label-caps text-xs bg-primary text-white py-3 px-6 rounded-xl font-bold shadow-md hover:bg-primary-container hover:text-on-primary-container transition-all">
                       EXPLORE DIRECTORY
                    </button>
                 </div>
              </div>

              <div className="p-4 bg-white border-t border-outline-variant shadow-[0_-4px_20px_rgba(0,0,0,0.02)] relative z-10">
                 <button className="w-full py-3.5 bg-surface-container-low text-on-surface border border-outline-variant rounded-xl flex items-center justify-center gap-2 px-4 hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-bold group">
                    <Send size={18} className="text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> 
                    New Message
                 </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function PostCard({ 
  id, author, initials, time, category, content, image, video, likes, comments, 
  isAlert, isTip, isMarket, likedByMe, marketItem, onReport, isReported, isVerified, verifiedRole 
}: any) {
  const [showMenu, setShowMenu] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const REPORT_REASONS = [
    'Spam',
    'Harassment',
    'Irrelevant Content',
    'Misinformation',
    'Other'
  ];

  return (
    <motion.article 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`agri-card !p-0 overflow-hidden relative ${
        isAlert ? 'border-l-4 border-l-error' : 
        isTip ? 'border-l-4 border-l-primary' : 
        isMarket ? 'border-l-4 border-l-secondary' : ''
      } ${isReported ? 'opacity-50 grayscale-[0.5]' : ''}`}
    >
      <div className="p-4 flex items-center justify-between relative">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm ${
            isAlert ? 'bg-error-container text-on-error-container' : 
            isMarket ? 'bg-secondary-container text-on-secondary-container' :
            'bg-secondary-container text-on-secondary-container'
          }`}>
            {isAlert ? <AlertCircle size={20} /> : initials}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-on-surface text-sm">{author}</span>
              {isVerified && (
                <div className="flex items-center gap-0.5 bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider h-fit">
                  <BadgeCheck size={10} />
                  {verifiedRole || 'Verified'}
                </div>
              )}
            </div>
            <span className="label-sm text-[10px] text-on-surface-variant flex items-center gap-1.5 opacity-80">
              {time} • <span className={`font-black ${
                isAlert ? 'text-error' : 
                isMarket ? 'text-secondary' :
                'text-primary'
              }`}>{category.toUpperCase()}</span>
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-full transition-colors text-on-surface-variant hover:text-primary hover:bg-primary/10" title="Connect / Add Friend">
            <UserPlus size={18} />
          </button>
          <button className="p-2 rounded-full transition-colors text-on-surface-variant hover:text-primary hover:bg-primary/10" title="Direct Message">
            <Send size={18} />
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className={`p-2 rounded-full transition-colors ${showMenu ? 'bg-surface-container text-on-surface' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'}`}
            >
              <MoreVertical size={20} />
            </button>
            
            <AnimatePresence>
              {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className={`absolute right-0 top-full mt-2 bg-white border border-outline-variant rounded-2xl shadow-2xl z-50 overflow-hidden ${isReporting ? 'w-56' : 'w-48'}`}
                >
                  <div className="p-1">
                    {!isReporting ? (
                      <>
                        <button 
                          onClick={() => {
                            if (!isReported) setIsReporting(true);
                          }}
                          disabled={isReported}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left text-sm font-bold transition-all ${
                            isReported 
                              ? 'text-emerald-600 bg-emerald-50' 
                              : 'text-error hover:bg-error/5'
                          }`}
                        >
                          {isReported ? <Check size={18} /> : <Flag size={18} />}
                          {isReported ? 'Reported' : 'Report Post'}
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left text-sm font-bold text-on-surface-variant hover:bg-surface-container transition-all">
                          <EyeOff size={18} />
                          Hide from Feed
                        </button>
                      </>
                    ) : (
                      <div className="space-y-1">
                        <div className="px-3 py-2 border-b border-stone-50 flex items-center justify-between">
                          <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Reason for report</span>
                        </div>
                        {REPORT_REASONS.map(reason => (
                          <button
                            key={reason}
                            onClick={() => {
                              onReport(reason);
                              setShowMenu(false);
                              setIsReporting(false);
                            }}
                            className="w-full px-4 py-2 rounded-lg text-left text-xs font-bold text-on-surface-variant hover:bg-error/5 hover:text-error transition-all"
                          >
                            {reason}
                          </button>
                        ))}
                        <button 
                          onClick={() => setIsReporting(false)}
                          className="w-full px-4 py-2 text-center text-[10px] font-black text-stone-400 hover:text-on-surface transition-colors"
                        >
                          CANCEL
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
        </div>
      </div>

      {isReported && (
        <div className="px-5 py-2 bg-error/5 border-y border-error/10 flex items-center gap-2 mb-4">
          <AlertCircle size={14} className="text-error" />
          <span className="text-[10px] font-black text-error uppercase tracking-widest">Post flagged for review</span>
        </div>
      )}

      <div className="px-5 pb-5 body-md text-on-surface leading-relaxed whitespace-pre-line">
        {content}
      </div>

      {marketItem && (
        <div className="mx-5 mb-5 p-4 bg-secondary-container/10 border border-secondary/20 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center text-secondary">
               <ThumbsUp size={20} />
             </div>
             <div>
               <p className="text-[10px] label-caps font-black text-secondary">MARKET LISTING</p>
               <p className="text-sm font-bold text-on-surface">{marketItem.name}</p>
             </div>
          </div>
          <div className="text-right">
             <p className="text-sm font-black text-secondary">{marketItem.price}</p>
             <button className="text-[10px] font-black underline text-secondary hover:text-on-secondary-container">VIEW ITEM</button>
          </div>
        </div>
      )}

      {video ? (
        <div className="w-full h-72 bg-surface-variant relative overflow-hidden group border-y border-outline-variant/30">
          <img 
            src={video.thumbnail} 
            alt="Farm Video Post" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
             <button 
               onClick={() => setIsPlaying(!isPlaying)}
               className="text-white hover:scale-110 transition-transform bg-black/40 rounded-full p-2 backdrop-blur-sm"
             >
               <PlayCircle size={64} strokeWidth={1} />
             </button>
          </div>
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
             <PlayCircle size={12} /> Video
          </div>
        </div>
      ) : image ? (
        <div className="w-full h-72 bg-surface-variant relative overflow-hidden group border-y border-outline-variant/30">
          <img 
            src={image} 
            alt="Farm Post" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      ) : null}

      <div className="p-3 px-5 flex items-center gap-6 border-t border-outline-variant/30 bg-surface/30">
        <button className={`flex items-center gap-2 transition-all py-1.5 px-3 rounded-xl ${likedByMe ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:bg-surface-container'}`}>
          <ThumbsUp size={18} fill={likedByMe ? "currentColor" : "none"} />
          <span className="label-sm font-black">{likes}</span>
        </button>
        <button className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-all py-1.5 px-3 rounded-xl hover:bg-surface-container">
          <MessageSquare size={18} />
          <span className="label-sm font-black">{comments}</span>
        </button>
        <div className="flex-1"></div>
        <button className="text-on-surface-variant hover:text-primary transition-all p-2 rounded-xl hover:bg-surface-container">
          <Share2 size={18} />
        </button>
      </div>
    </motion.article>
  );
}

