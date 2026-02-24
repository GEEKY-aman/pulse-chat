"use client";

import { SignInButton, SignUpButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  MessageCircle,
  Users,
  Zap,
  Shield,
  Smile,
  Bell,
  ArrowRight,
  Sparkles,
  Globe,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();

  return (
    <>
      {/* If signed in, redirect to /chat */}
      <SignedIn>
        <RedirectToChat />
      </SignedIn>

      <SignedOut>
        <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden">
          {/* Ambient Background */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/8 blur-[120px] animate-float" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/8 blur-[120px] animate-float-delayed" />
            <div className="absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[100px] animate-float-slow" />
            {/* Grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
          </div>

          {/* Navbar */}
          <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">Pulse</span>
            </div>
            <div className="flex items-center gap-3">
              <SignInButton mode="modal">
                <button className="px-5 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-5 py-2.5 text-sm font-semibold bg-white text-black rounded-full hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
                  Get Started Free
                </button>
              </SignUpButton>
            </div>
          </nav>

          {/* Hero Section */}
          <section className="relative z-10 max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-20 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-sm text-zinc-400 mb-8 animate-fade-in-up">
              <Sparkles className="h-3.5 w-3.5 text-blue-400" />
              Real-time messaging, reimagined
            </div>

            {/* Title */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter leading-[0.9] mb-6 animate-fade-in-up animation-delay-100">
              <span className="bg-gradient-to-b from-white via-white to-zinc-500 bg-clip-text text-transparent">
                Chat at the
              </span>
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                speed of thought
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up animation-delay-200">
              Pulse delivers instant messaging with real-time sync, group chats, reactions, and a beautiful interface. Built for teams, friends, and everyone in between.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up animation-delay-300">
              <SignUpButton mode="modal">
                <button className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-full font-semibold text-base hover:shadow-[0_0_40px_rgba(99,102,241,0.4)] transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                  Start Chatting Now
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </SignUpButton>
              <SignInButton mode="modal">
                <button className="px-8 py-4 border border-white/15 text-zinc-300 rounded-full font-medium text-base hover:bg-white/5 hover:border-white/25 transition-all">
                  I have an account
                </button>
              </SignInButton>
            </div>

            {/* App Preview Mock */}
            <div className="mt-20 relative max-w-4xl mx-auto animate-fade-in-up animation-delay-500">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-1.5 shadow-2xl shadow-black/50">
                <div className="rounded-xl bg-gradient-to-b from-zinc-900 to-zinc-950 overflow-hidden">
                  {/* Mock Toolbar */}
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/80" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                      <div className="w-3 h-3 rounded-full bg-green-500/80" />
                    </div>
                    <div className="flex-1 text-center text-xs text-zinc-500">Pulse — Real-time Chat</div>
                  </div>
                  {/* Mock Chat UI */}
                  <div className="flex h-[340px]">
                    {/* Mock Sidebar */}
                    <div className="w-64 border-r border-white/5 p-4 hidden sm:block">
                      <div className="text-sm font-semibold text-zinc-300 mb-4">Messages</div>
                      {[
                        { name: "Alex Morgan", msg: "Hey! Are you free today?", online: true, unread: 2 },
                        { name: "Design Team", msg: "Sarah: New mockups ready 🎨", online: false, unread: 0 },
                        { name: "Jordan Lee", msg: "You: Sounds great! 🚀", online: true, unread: 0 },
                      ].map((chat, i) => (
                        <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg mb-1 ${i === 0 ? "bg-white/5" : "hover:bg-white/[0.03]"} transition-colors`}>
                          <div className="relative">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500/30 to-violet-500/30 flex items-center justify-center text-xs font-bold text-zinc-300">
                              {chat.name.charAt(0)}
                            </div>
                            {chat.online && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-zinc-900" />}
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium text-zinc-200 truncate">{chat.name}</span>
                              {chat.unread > 0 && <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{chat.unread}</span>}
                            </div>
                            <span className="text-xs text-zinc-500 truncate block">{chat.msg}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {/* Mock Chat Area */}
                    <div className="flex-1 flex flex-col">
                      <div className="p-4 border-b border-white/5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/30 to-violet-500/30 flex items-center justify-center text-xs font-bold text-zinc-300">A</div>
                        <div>
                          <div className="text-sm font-semibold text-zinc-200">Alex Morgan</div>
                          <div className="text-xs text-green-400">Online</div>
                        </div>
                      </div>
                      <div className="flex-1 p-4 space-y-3 overflow-hidden">
                        <div className="flex justify-start"><div className="bg-zinc-800 px-4 py-2 rounded-2xl rounded-bl-sm text-sm text-zinc-200 max-w-[70%]">Hey! Are you free today? 😊</div></div>
                        <div className="flex justify-end"><div className="bg-blue-600 px-4 py-2 rounded-2xl rounded-br-sm text-sm text-white max-w-[70%]">Yeah! What's up?</div></div>
                        <div className="flex justify-start"><div className="bg-zinc-800 px-4 py-2 rounded-2xl rounded-bl-sm text-sm text-zinc-200 max-w-[70%]">Let's grab coffee and brainstorm ☕</div></div>
                        <div className="flex justify-end"><div className="bg-blue-600 px-4 py-2 rounded-2xl rounded-br-sm text-sm text-white max-w-[70%]">Sounds perfect! 🚀</div></div>
                        <div className="flex gap-2 items-center text-xs text-zinc-500">
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">A</div>
                          <div className="flex gap-1">
                            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Glow effect under the preview */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[80%] h-24 bg-gradient-to-r from-blue-600/20 via-violet-600/20 to-cyan-500/20 blur-3xl rounded-full" />
            </div>
          </section>

          {/* Features Grid */}
          <section className="relative z-10 max-w-6xl mx-auto px-6 py-24">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Everything you need to stay connected</h2>
              <p className="text-zinc-400 text-lg max-w-xl mx-auto">Packed with features that make conversations effortless and delightful.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { icon: Zap, title: "Real-Time Sync", desc: "Messages appear instantly across all devices. No refresh needed — ever.", color: "from-yellow-500 to-orange-500" },
                { icon: Users, title: "Group Chats", desc: "Create groups, add members, and collaborate with everyone at once.", color: "from-blue-500 to-cyan-500" },
                { icon: Smile, title: "Emoji Reactions", desc: "React to messages with 👍 ❤️ 😂 😮 😢. Express yourself instantly.", color: "from-pink-500 to-rose-500" },
                { icon: Bell, title: "Unread Badges", desc: "Never miss a message. Smart badges show exactly what's new.", color: "from-violet-500 to-purple-500" },
                { icon: Shield, title: "Secure Auth", desc: "Sign in with Google or email. Powered by Clerk for enterprise-grade security.", color: "from-green-500 to-emerald-500" },
                { icon: Globe, title: "Responsive Design", desc: "Beautiful on desktop, tablet, and mobile. Chat from anywhere.", color: "from-cyan-500 to-blue-500" },
              ].map((feature, i) => (
                <div key={i} className="group p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300 cursor-default">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                    <feature.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How it Works */}
          <section className="relative z-10 max-w-4xl mx-auto px-6 py-24">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Up and running in seconds</h2>
              <p className="text-zinc-400 text-lg">Three simple steps to start chatting.</p>
            </div>
            <div className="flex flex-col md:flex-row gap-8">
              {[
                { step: "01", title: "Create Account", desc: "Sign up with Google or email in one click. It takes just 5 seconds." },
                { step: "02", title: "Find People", desc: "Search for users or create a group. Your contacts are just a search away." },
                { step: "03", title: "Start Chatting", desc: "Send messages, react with emojis, and enjoy real-time conversations." },
              ].map((item, i) => (
                <div key={i} className="flex-1 relative p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                  <span className="text-5xl font-black text-white/[0.04] absolute top-4 right-6">{item.step}</span>
                  <div className="relative z-10">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white mb-4">{item.step}</div>
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Final CTA */}
          <section className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
            <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.03] to-transparent p-12 md:p-16 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-violet-600/10 to-cyan-500/10" />
              <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Ready to connect?</h2>
                <p className="text-zinc-400 text-lg mb-8 max-w-md mx-auto">Join Pulse today and experience messaging that feels alive.</p>
                <SignUpButton mode="modal">
                  <button className="group px-10 py-4 bg-white text-black rounded-full font-semibold text-base hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] flex items-center gap-2 mx-auto">
                    Get Started — It&apos;s Free
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </SignUpButton>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="relative z-10 border-t border-white/5 px-6 py-8">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                  <Zap className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="font-semibold text-sm">Pulse</span>
              </div>
              <p className="text-zinc-500 text-sm">
                Built with Next.js, Convex & Clerk. © {new Date().getFullYear()} Pulse Chat.
              </p>
            </div>
          </footer>
        </div>
      </SignedOut>
    </>
  );
}

function RedirectToChat() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/chat");
  }, [router]);
  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
    </div>
  );
}
