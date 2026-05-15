import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRooms } from '../../store/actions/chatActions';

import ConversationList from './ConversationList'; 
import ChatArea from './ChatArea';

const Chatbox = () => {
  const dispatch = useDispatch();
  const { selectedRoom } = useSelector((state) => state.chat);

  useEffect(() => {
    dispatch(fetchRooms());
  }, [dispatch]);

  return (
    <div className="flex w-full h-[calc(100dvh-64px)] bg-white overflow-hidden relative min-w-0">
      
      <ConversationList />
      
      <main 
        className={`
          ${!selectedRoom ? 'hidden md:flex' : 'flex'} 
          flex-1 min-w-0 h-full relative
        `}
      >
        <ChatArea />
      </main>

    </div>
  );
};

export default Chatbox;