import React from 'react';
import { Sprout } from 'lucide-react';

export default function EmptyState({ icon: Icon = Sprout, title, description, action, secondaryAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={28} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        {action}
        {secondaryAction}
      </div>
    </div>
  );
}
