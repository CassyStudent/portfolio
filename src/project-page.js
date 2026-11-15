import './styles/base.css';
import './styles/sparkle.css';
import './styles/project-page.css';
import './styles/project-scrapbook.css';
import { initializeProjectScrapbook } from './project-scrapbook.js';
import { initializeSparkleTrail } from './sparkle-trail.js';

// Case studies have their own entry: returning from a project does not replay a logo here.
initializeSparkleTrail();

initializeProjectScrapbook();
