import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ThumbsUp, ThumbsDown, MessageCircle, ArrowRight } from 'lucide-react';
import CategoryCard from '../components/CategoryCard';
import FAQAccordion from '../components/FAQAccordion';
import helpData from '../utils/helpContent.json';
import useStore from '../store/useStore';
import './HelpCenter.css';

const HelpCenter = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeArticle, setActiveArticle] = useState(null);
  const { addToast } = useStore();

  const filteredArticles = useMemo(() => {
    if (!searchTerm) return [];
    return helpData.articles.filter(article => 
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [searchTerm]);

  const handleFeedback = (isHelpful) => {
    addToast(isHelpful ? "Thanks for your feedback!" : "We'll work on making this better.");
  };

  const currentCategory = helpData.categories.find(c => c.id === activeCategory);

  return (
    <div className="help-center-page">
      {/* Header & Search */}
      <div className="help-hero">
        <h1>How can we help you?</h1>
        <div className="help-search-box glass-card">
          <Search className="search-icon" size={20} />
          <input 
            type="text" 
            placeholder="Search for articles, features, or troubleshooting..." 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setActiveCategory(null);
              setActiveArticle(null);
            }}
          />
        </div>
      </div>

      <div className="help-content-area">
        {/* Search Results */}
        {searchTerm && (
          <div className="search-results">
            <h3>{filteredArticles.length} results for "{searchTerm}"</h3>
            <div className="article-list">
              {filteredArticles.length > 0 ? (
                filteredArticles.map(article => (
                  <div key={article.id} className="article-item glass-card" onClick={() => setActiveArticle(article)}>
                    <div className="article-preview">
                      <h4>{article.title}</h4>
                      <p>{article.description}</p>
                    </div>
                    <ArrowRight size={18} />
                  </div>
                ))
              ) : (
                <div className="empty-search glass-card">
                  <p>No articles found. Try different keywords or contact support.</p>
                  <button className="btn btn-primary" onClick={() => setActiveCategory('support')}>Contact Support</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Home / Categories View */}
        {!searchTerm && !activeCategory && !activeArticle && (
          <div className="help-home">
            <div className="category-grid">
              {helpData.categories.map(cat => (
                <CategoryCard 
                  key={cat.id} 
                  {...cat} 
                  onClick={() => setActiveCategory(cat.id)} 
                />
              ))}
            </div>
            
            <div className="home-footer-grid">
              <div className="faq-container">
                <FAQAccordion faqs={helpData.faqs} />
              </div>
              <div className="support-cta glass-card">
                <MessageCircle size={32} className="cta-icon" />
                <h3>Still need help?</h3>
                <p>Our support team is available 24/7 to assist you with any questions.</p>
                <button className="btn btn-primary">Start Live Chat</button>
                <button className="btn btn-outline" onClick={() => setActiveCategory('support')}>Email Support</button>
              </div>
            </div>
          </div>
        )}

        {/* Category Articles View */}
        {!searchTerm && activeCategory && activeCategory !== 'support' && !activeArticle && (
          <div className="category-view">
            <button className="btn-back" onClick={() => setActiveCategory(null)}>
              <ChevronLeft size={18} /> Back to Help Center
            </button>
            <div className="category-header">
              <div className="cat-icon-large">
                {/* Dynamically would use Icon component here */}
              </div>
              <div className="cat-info-large">
                <h2>{currentCategory.title}</h2>
                <p>{currentCategory.description}</p>
              </div>
            </div>
            <div className="article-list">
              {helpData.articles.filter(a => a.categoryId === activeCategory).map(article => (
                <div key={article.id} className="article-item glass-card" onClick={() => setActiveArticle(article)}>
                  <div className="article-preview">
                    <h4>{article.title}</h4>
                    <p>{article.description}</p>
                  </div>
                  <ArrowRight size={18} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Article Detail View */}
        {(activeArticle) && (
          <div className="article-detail">
            <button className="btn-back" onClick={() => setActiveArticle(null)}>
              <ChevronLeft size={18} /> Back to List
            </button>
            <div className="article-header">
              <h1>{activeArticle.title}</h1>
              <p className="article-desc">{activeArticle.description}</p>
            </div>
            <div className="article-body glass-card">
              <div className="article-text">
                {activeArticle.content.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div className="article-feedback">
                <p>Was this article helpful?</p>
                <div className="feedback-btns">
                  <button className="btn-feedback" onClick={() => handleFeedback(true)}>
                    <ThumbsUp size={16} /> Yes
                  </button>
                  <button className="btn-feedback" onClick={() => handleFeedback(false)}>
                    <ThumbsDown size={16} /> No
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Support View */}
        {activeCategory === 'support' && (
          <div className="support-view">
            <button className="btn-back" onClick={() => setActiveCategory(null)}>
              <ChevronLeft size={18} /> Back to Help Center
            </button>
            <div className="support-form-container glass-card">
              <h2>Contact Support</h2>
              <p>Send us a message and we'll get back to you as soon as possible.</p>
              <form className="support-form" onSubmit={(e) => { e.preventDefault(); addToast("Message sent successfully!", "success"); setActiveCategory(null); }}>
                <div className="form-group-help">
                  <label>Subject</label>
                  <input type="text" placeholder="Issue with Pipeline filters" required />
                </div>
                <div className="form-group-help">
                  <label>Description</label>
                  <textarea rows="4" placeholder="Please provide as much detail as possible..." required></textarea>
                </div>
                <button type="submit" className="btn btn-primary">Send Message</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpCenter;
