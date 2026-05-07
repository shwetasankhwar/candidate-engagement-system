import React from 'react';
import * as Icons from 'lucide-react';
import './CategoryCard.css';

const CategoryCard = ({ title, icon, description, onClick }) => {
  const IconComponent = Icons[icon] || Icons.HelpCircle;

  return (
    <div className="category-card glass-card" onClick={onClick}>
      <div className="category-icon">
        <IconComponent size={32} />
      </div>
      <div className="category-info">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
    </div>
  );
};

export default CategoryCard;
