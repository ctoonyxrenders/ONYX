export default function ChatEmpty() {
  return (
    <div className="chat-content-empty flex min-h-0 flex-1 items-center justify-center p-6">
      <div className="text-center">
        <h1 className="m-0 text-lg font-medium text-gray-700">Select a conversation</h1>
        <p className="text-gray-500">Choose a client on the left to open their chat.</p>
      </div>
    </div>
  );
}
