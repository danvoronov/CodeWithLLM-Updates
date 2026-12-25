const fs = require('fs');
const path = require('path');
const mdToHtml = require('./src/md2html');
const { setPaths, preparePosts, pairTranslations, postFooter, escapeHtml } = require('./src/publications');
const { buildCatalog } = require('./src/catalog');
const { metadata, writeSitemap } = require('./src/metadata');
const { writeDiscovery } = require('./src/discovery');
const { loadPopularity } = require('./src/popular');
const { coverRenderer } = require('./src/covers');
const { posts_source, siteUrl, ALLOWED_EXTENSIONS, menuItems, postsConfig, siteConfig, commentsConfig, githubConfig } = require('./config');

const publicDir = path.join(__dirname, 'public');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function removeDirectoryContentsWithRetry(dirPath, maxAttempts = 5) {
  if (!fs.existsSync(dirPath)) return;

  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    const curPath = path.join(dirPath, file);
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        if (fs.lstatSync(curPath).isDirectory()) {
          await removeDirectoryContentsWithRetry(curPath, maxAttempts);
          fs.rmdirSync(curPath);
        } else {
          fs.unlinkSync(curPath);
        }
        break; 
      } catch (error) {
        if (attempt === maxAttempts) {
          console.error(`Не удалось удалить ${curPath} после ${maxAttempts} попыток`);
          throw error;
        }
        console.log(`Попытка ${attempt} удалить ${curPath} не удалась, ждем перед следующей попыткой...`);
        await sleep(1000);
      }
    }
  }
}

function isAllowedFile(filename) {
  const ext = path.extname(filename).toLowerCase();
  return Object.values(ALLOWED_EXTENSIONS).flat().includes(ext);
}


function removeMetaTags(content) {
  if (content.trim().startsWith('<!--') && content.includes('-->')) {
    const endIndex = content.indexOf('-->');
    return content.slice(endIndex + 3);
  }
  return content;
}

function getPostDate(filename, year = new Date().getFullYear(), month = 1) {
  // Берём только первую часть до пробела или до .md
  const base = filename.split(' ')[0];
  const match = base.match(/(\d{4})-(\d{2})-(\d{2})-(\d{2})-(\d{2})(?:-(\d{2}))?/);
  if (match) {
    const [_, fileYear, fileMonth, day, hour, minute, second = '00'] = match;
    return `${fileYear}-${fileMonth}-${day}T${hour}:${minute}:${second}`;
  }

  const day = parseInt(filename.split('.')[0]);
  if (isNaN(day) || day < 1 || day > 31) {
    return new Date().toISOString().split('.')[0];
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  if (isNaN(date.getTime())) {
    return new Date().toISOString().split('.')[0];
  }

  return date.toISOString().split('.')[0];
}

function formatPostTitle(filename) {
  const match = filename.match(/(\d{4})-(\d{2})-(\d{2})-(\d{2})-(\d{2})/);
  if (match) {
    const [_, year, month, day, hour, minute] = match;
    return {
      date: `${year}-${month}-${day}`,
      time: `${hour}:${minute}`
    };
  }
  return {
    date: filename.replace('.md', ''),
    time: ''
  };
}

function processLanguagePosts(langConfig) {
  const posts = [];
  
  langConfig.forEach(({year, path: yearDir}) => {
    const yearPath = path.join('..', yearDir);
    if (!fs.existsSync(yearPath)) return;
    
    const months = fs.readdirSync(yearPath)
      .filter(item => {
        const fullPath = path.join(yearPath, item);
        return fs.statSync(fullPath).isDirectory() && !isNaN(parseInt(item));
      });
    
    months.forEach(month => {
      const monthNum = parseInt(month);
      const monthPath = path.join(yearPath, month);
      const files = fs.readdirSync(monthPath)
        .filter(item => {
          const fullPath = path.join(monthPath, item);
          return fs.statSync(fullPath).isFile();
        });
      
      files.forEach(file => {
        if (!isAllowedFile(file) || file.startsWith('Untitled')) return;
        
        const ext = path.extname(file).toLowerCase();
        if (!ALLOWED_EXTENSIONS.markdown.includes(ext)) return;
        
        const rawContent = fs.readFileSync(path.join(monthPath, file), 'utf8');
        const cleanContent = removeMetaTags(rawContent);
        const content = mdToHtml(cleanContent);
        const date = getPostDate(file, year, monthNum);
        
        posts.push({
          title: file.match(/^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}/) ? formatPostTitle(file) : file.replace('.md', ''),
          content,
          rawContent: cleanContent,
          sourceDate: rawContent.match(/^<!--\s*date:\s*([\dT:-]+)/)?.[1],
          date,
          month: monthNum
        });
      });
    });
  });
  
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

function copyImages(sourcePath, targetPath) {
  if (!fs.existsSync(sourcePath)) return;
  
  const files = fs.readdirSync(sourcePath);
  files.forEach(file => {
    const curPath = path.join(sourcePath, file);
    const stat = fs.statSync(curPath);
    
    if (stat.isDirectory()) {
      copyImages(curPath, targetPath);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (ALLOWED_EXTENSIONS.images.includes(ext)) {
        const targetFile = path.join(targetPath, file);
        fs.copyFileSync(curPath, targetFile);
      }
    }
  });
}

function copyAudio(sourcePath, targetPath) {
  if (!fs.existsSync(sourcePath)) return;
  
  const files = fs.readdirSync(sourcePath);
  files.forEach(file => {
    const curPath = path.join(sourcePath, file);
    const stat = fs.statSync(curPath);
    
    if (stat.isDirectory()) {
      copyAudio(curPath, targetPath);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (ALLOWED_EXTENSIONS.audio.includes(ext)) {
        const targetFile = path.join(targetPath, file);
        fs.copyFileSync(curPath, targetFile);
      }
    }
  });
}

function generatePostId(post, language) {
  const date = new Date(post.date);
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const timeStr = `${String(date.getHours()).padStart(2, '0')}-${String(date.getMinutes()).padStart(2, '0')}`;
  return `post-${language === 'uk' ? 'ua-' : ''}${dateStr}_${timeStr}${post.suffix}`;
}

function groupPostsByYearAndMonth(posts) {
  const grouped = {};
  posts.forEach(post => {
    const date = new Date(post.date);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const monthKey = `${year}-${month}`;
    
    if (!grouped[year]) {
      grouped[year] = {};
    }
    if (!grouped[year][month]) {
      grouped[year][month] = [];
    }
    grouped[year][month].push(post);
  });
  return grouped;
}

function getMonthTitle(params, language) {
  const { year, month } = params;
  const monthName = postsConfig.monthNames[language === 'uk' ? 'uk' : 'en'][month - 1];
  return `${monthName} ${year}`;
}

function createCommentsSection(post, language) {
  const postId = generatePostId(post, language);
  return `
    <div class="comments-section">
      <hr class="comments-divider">
      <div id="comments">
        <script src="https://giscus.app/client.js" 
          data-repo="${commentsConfig.repo}" 
          data-repo-id="${commentsConfig.repoId}" 
          data-category="${commentsConfig.category}" 
          data-category-id="${commentsConfig.categoryId}" 
          data-mapping="${commentsConfig.mapping}" 
          data-term="${postId}"
          data-strict="${commentsConfig.strict}" 
          data-reactions-enabled="${commentsConfig.reactionsEnabled}" 
          data-emit-metadata="${commentsConfig.emitMetadata}" 
          data-input-position="${commentsConfig.inputPosition}" 
          data-theme="${commentsConfig.theme}" 
          data-lang="${commentsConfig.lang}" 
          crossorigin="anonymous" 
          async></script>
      </div>
    </div>`;
}

function createCommentsLink(post, language, path) {
  return `<p class="comments-link"><a href="${path}#comments">${siteConfig.ui[language === 'uk' ? 'uk' : 'en'].comments}</a></p>`;
}

let createPageWithMenu;

function createPostPage(post, language) {

  return createPageWithMenu(
    post.headline,
    `<div class="post" data-title="${post.title.date}" data-time="${post.title.time}">
      <h1 class="post-headline">${escapeHtml(post.headline)}</h1>
      ${post.body}
      ${postFooter(post, language, siteConfig.ui[language])}
      ${createCommentsSection(post, language)}
    </div>`, 
    language==='uk'?'ukr':'index', 
    [post],
    { path: post.path, alternate: post.alternate, description: post.description, article: post, image: post.cover }
  );
}

function createFilterInput(language) {
  const lang = language === 'uk' ? 'uk' : 'en';
  const placeholder = lang === 'uk' ? 'Фільтр:' : 'Filter:';
  const archiveLabel = lang === 'uk' ? 'Весь архів' : 'All posts';
  const searchPath = lang === 'uk' ? '/ua/search/' : '/search/';
  
  return `
    <div class="filter-wrapper">
      <div class="input-container">
        <input type="text" id="postsFilter" class="posts-filter" aria-label="${placeholder}" placeholder="${placeholder}" autocomplete="off">
        <button type="button" id="clearFilter" class="clear-filter" aria-label="Очистить">✕</button>
      </div>
      <button type="button" id="archiveSearchBtn" class="archive-search-btn">${archiveLabel}</button>
      <div id="tagSuggestionsWrapper" class="tags-suggestions">
        <div id="tagSuggestions" class="tag-chips"></div>
      </div>
    </div>
    <script>
      document.addEventListener('DOMContentLoaded', () => {
        const filterInput = document.getElementById('postsFilter');
        const clearFilterBtn = document.getElementById('clearFilter');
        const archiveSearchBtn = document.getElementById('archiveSearchBtn');
        const posts = document.querySelectorAll('.post-wrapper');
        const tagSuggestions = document.getElementById('tagSuggestions');
        const tagSuggestionsWrapper = document.getElementById('tagSuggestionsWrapper');
        const minChars = 3;
        
        // Управление расширением поля фильтра
        filterInput.addEventListener('focus', () => {
          filterInput.classList.add('expanded');
          if (filterInput.value.trim().length > 0) {
            archiveSearchBtn.classList.add('visible');
          }
          // Показываем кнопку очистки, если есть текст
          toggleClearButton();
        });
        
        // Обновленная логика сворачивания поля
        filterInput.addEventListener('blur', () => {
          // Сужаем поле только если оно пустое
          if (filterInput.value.trim() === '') {
            filterInput.classList.remove('expanded');
            archiveSearchBtn.classList.remove('visible');
          } else {
            // Если есть текст, оставляем поле развернутым
            filterInput.classList.add('expanded');
          }
        });
        
        function searchArchive() {
          const q = filterInput.value.trim();
          if (q) location.assign('${searchPath}#' + new URLSearchParams({ q }));
        }
        archiveSearchBtn.addEventListener('click', searchArchive);
        filterInput.addEventListener('keydown', event => {
          if (event.key === 'Enter' && !event.isComposing) searchArchive();
        });
        
        // Обновляем состояние поля и кнопок при вводе
        filterInput.addEventListener('input', () => {
          const hasText = filterInput.value.trim().length > 0;
          
          // Управляем видимостью кнопки GitHub и состоянием поля
          if (hasText) {
            archiveSearchBtn.classList.add('visible');
            filterInput.classList.add('expanded');
          } else {
            archiveSearchBtn.classList.remove('visible');
          }
          
          // Обновляем поиск и кнопку очистки
          updateSearch();
          toggleClearButton();
        });
        
        // Добавляем обработчик клика по дате в вертикальной полоске
        document.querySelectorAll('.post').forEach(post => {
          // Используем делегирование событий для ::after
          post.addEventListener('click', (e) => {
            // Проверяем, был ли клик по ::after элементу
            // Для этого проверяем координаты клика относительно поста
            const rect = post.getBoundingClientRect();
            const isClickOnAfter = e.clientX <= rect.left + 30; // 30px - примерная ширина ::after
            
            if (isClickOnAfter) {
              const postUrl = post.getAttribute('data-post-url');
              if (postUrl) {
                window.location.href = postUrl;
              }
            }
          });
        });
        
        // Запоминаем положение скролла перед фильтрацией
        let lastScrollPosition = 0;
        let lastHighlightedPosts = [];
        let originalContents = new Map();
        
        // Управление отображением панели тегов
        filterInput.addEventListener('focus', () => {
          tagSuggestionsWrapper.classList.add('visible');
        });
        
        // Скрываем панель только если клик был вне фильтра и панели тегов
        document.addEventListener('click', (e) => {
          if (!filterInput.contains(e.target) && !tagSuggestionsWrapper.contains(e.target)) {
            tagSuggestionsWrapper.classList.remove('visible');
          }
        });
        
        // Обработчик для кнопки очистки
        clearFilterBtn.addEventListener('click', () => {
          filterInput.value = '';
          updateSearch();
          filterInput.focus(); // Сохраняем фокус на поле
          toggleClearButton();
          archiveSearchBtn.classList.remove('visible');
          
          // Не сужаем поле, так как оно в фокусе
        });
        
        // Функция для отображения/скрытия кнопки очистки
        function toggleClearButton() {
          // Всегда показываем кнопку очистки, если в поле есть текст
          const hasText = filterInput.value.trim().length > 0;
          clearFilterBtn.style.display = hasText ? 'block' : 'none';
        }
        
        // Инициализация состояния кнопки очистки
        toggleClearButton();
        
        // Сохраняем оригинальный HTML всех постов
        posts.forEach(postWrapper => {
          const post = postWrapper.querySelector('.post');
          if (post) {
            originalContents.set(post, post.innerHTML);
          }
        });
        
        // Собираем все теги со страницы
        function collectTags() {
          const tagRegex = /#([a-zA-Zа-яА-ЯёЁіІїЇєЄ0-9]+)/g;
          const tagCounts = {};
          
          posts.forEach(postWrapper => {
            const postContent = postWrapper.textContent;
            const matches = postContent.match(tagRegex);
            
            if (matches) {
              matches.forEach(tag => {
                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
              });
            }
          });
          
          // Сортируем по популярности
          return Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 15)
            .map(([tag]) => tag);
        }
        
        // Создаем чипсы тегов для автодополнения
        function createTagChips() {
          const tags = collectTags();
          tagSuggestions.innerHTML = '';
          
          tags.forEach(tag => {
            const chip = document.createElement('div');
            chip.className = 'tag-chip';
            chip.textContent = tag.startsWith('#') ? tag.slice(1) : tag;
            chip.dataset.tag = tag;
            
            chip.addEventListener('click', () => {
              filterInput.value = tag;
              filterInput.focus();
              filterInput.dispatchEvent(new Event('input', { bubbles: true }));
              // Не скрываем панель после клика на тег, чтобы можно было выбрать другой тег
            });
            
            tagSuggestions.appendChild(chip);
          });
        }
        
        // Функция для подсветки найденного текста
        function highlightText(originalHtml, searchText) {
          if (!searchText || searchText.length < minChars) return originalHtml;
          
          // Разбиваем HTML на части: текст и теги
          let parts = [];
          let inTag = false;
          let currentText = '';
          
          for (let i = 0; i < originalHtml.length; i++) {
            const char = originalHtml[i];
            
            if (char === '<') {
              if (currentText) parts.push({type: 'text', content: currentText});
              currentText = '<';
              inTag = true;
            } else if (char === '>') {
              currentText += '>';
              parts.push({type: 'tag', content: currentText});
              currentText = '';
              inTag = false;
            } else {
              currentText += char;
            }
          }
          
          if (currentText) parts.push({type: inTag ? 'tag' : 'text', content: currentText});
          
          // Подсвечиваем только в текстовых частях
          for (let i = 0; i < parts.length; i++) {
            if (parts[i].type === 'text') {
              const lowerContent = parts[i].content.toLowerCase();
              const lowerSearch = searchText.toLowerCase();
              let highlightedContent = '';
              let lastIndex = 0;
              
              while (true) {
                const foundIndex = lowerContent.indexOf(lowerSearch, lastIndex);
                if (foundIndex === -1) break;
                
                // Добавляем текст до совпадения
                highlightedContent += parts[i].content.slice(lastIndex, foundIndex);
                
                // Добавляем подсвеченное совпадение
                const matchedText = parts[i].content.slice(foundIndex, foundIndex + searchText.length);
                highlightedContent += '<span class="highlight-search">' + matchedText + '</span>';
                
                lastIndex = foundIndex + searchText.length;
              }
              
              // Добавляем оставшийся текст
              highlightedContent += parts[i].content.slice(lastIndex);
              parts[i].content = highlightedContent;
            }
          }
          
          // Собираем HTML обратно
          return parts.map(part => part.content).join('');
        }
        
        function updateSearch() {
          const searchText = filterInput.value.toLowerCase().trim();
          
          // Сначала вернем всё к оригинальному состоянию
          lastHighlightedPosts.forEach(post => {
            if (originalContents.has(post)) {
              post.innerHTML = originalContents.get(post);
            }
          });
          lastHighlightedPosts = [];
          
          if (searchText.length >= minChars || /^#.$/.test(searchText)) {
            // Запоминаем положение
            lastScrollPosition = window.scrollY;
            
            posts.forEach(postWrapper => {
              const post = postWrapper.querySelector('.post');
              const postContent = post.textContent.toLowerCase();
              const isVisible = postContent.includes(searchText);
              
              postWrapper.style.display = isVisible ? 'block' : 'none';
              
              if (isVisible) {
                // Подсвечиваем текст
                if (originalContents.has(post)) {
                  const originalHTML = originalContents.get(post);
                  post.innerHTML = highlightText(originalHTML, searchText);
                  lastHighlightedPosts.push(post);
                }
              }
            });
            
            // Прокручиваем к началу, чтобы пользователь видел фильтрованный контент
            if (window.scrollY > 200) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          } else {
            posts.forEach(postWrapper => {
              postWrapper.style.display = 'block';
            });
            
            // Возвращаем пользователя к предыдущей позиции скролла
            if (lastScrollPosition > 0 && searchText.length === 0) {
              window.scrollTo({ top: lastScrollPosition, behavior: 'auto' });
              lastScrollPosition = 0;
            }
          }
        }
        
        // Инициализация
        createTagChips();
        const tag = new URLSearchParams(location.search).get('tag');
        if (tag && Array.from(document.querySelectorAll('.post-tag')).some(item => item.textContent === '#' + tag)) {
          filterInput.value = '#' + tag;
          filterInput.dispatchEvent(new Event('input'));
        }
        
        // Очистка фильтра при нажатии Escape
        document.addEventListener('keydown', function(e) {
          if (e.key === 'Escape') {
            // Проверяем, есть ли текст в поле фильтра
            if (filterInput.value.trim() !== '') {
              filterInput.classList.remove('expanded');
              filterInput.value = '';
              updateSearch();
              toggleClearButton();
              archiveSearchBtn.classList.remove('visible');
              tagSuggestionsWrapper.classList.remove('visible');
              
              // Если фокус был в поле ввода, убираем его
              if (document.activeElement === filterInput) {
                filterInput.blur();
                // Поле сузится автоматически в обработчике blur, так как оно пустое
              }
            }
          }
        });
      });
    </script>
  `;
}

function createMonthArchivePage(posts, month, year, language, monthsData, currentMonth, allPosts, translations) {
  const title = `${getMonthTitle({year: parseInt(year), month: parseInt(month)}, language)}`;
  const basePath = language === 'uk' ? '/ua/' : '/';
  const monthKey = currentMonth || `${year}-${String(month).padStart(2, '0')}`;
  const postsForMonth = [...posts].sort((a, b) => new Date(a.date) - new Date(b.date));

  return createPage(title, `
    <div class="container" style="grid-template-columns: 1fr">
      ${createArchiveNavigation(monthsData, currentMonth, language)}
      ${postsForMonth.map(post => {
        const fullPath = post.path;
        return `
        <div class="post-wrapper">
          <div class="post" data-title="${post.title.date}" data-time="${post.title.time}" data-date="${post.date}" data-post-url="${fullPath}">
            ${post.content}
              ${createCommentsLink(post, language, fullPath)}
            </div>
          </div>
        `;
      }).join('\n')}
      ${createArchiveNavigation(monthsData, currentMonth, language)}
    </div>
  `, language === 'uk' ? 'ukr' : 'index', allPosts, currentMonth, '', {
    path: basePath + monthKey + '/',
    alternate: translations[year]?.[month] && (language === 'uk' ? '/' : '/ua/') + monthKey + '/',
    description: title + ' — ' + siteConfig.descriptions[language === 'uk' ? 'ukr' : 'index']
  });
}

function writeTagArchives(tags, translations, language) {
  const uk = language === 'uk';
  for (const [key, tag] of tags) {
    if (!tag.path) continue;
    const title = '#' + tag.label + (uk ? ' — програмування з ШІ' : ' — AI coding updates');
    const description = (uk ? 'Публікації за тегом ' : 'Posts tagged ') + '#' + tag.label + ' — ' +
      tag.posts.slice(0, 2).map(post => post.headline).join(' · ');
    const content = `<div class="container" style="grid-template-columns: 1fr">
      <div class="archive-header tag-header"><h1>#${tag.label}</h1>
        <a data-subscribe="rss" href="${tag.path}feed.xml">RSS</a></div>
      <div class="posts">${tag.posts.map(post => `<div class="post-wrapper">
        <div class="post tag-summary" data-title="${post.title.date}" data-time="${post.title.time}" data-post-url="${post.path}">
          <h2><a href="${post.path}">${escapeHtml(post.headline)}</a></h2>
          ${post.description === post.headline ? '' : '<p>' + escapeHtml(post.description) + '</p>'}
        </div>
      </div>`).join('\n')}</div>
    </div>`;
    const dir = path.join(publicDir, tag.path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), createPageWithMenu(title, content, uk ? 'ukr' : 'index',
      tag.posts, { path: tag.path, alternate: translations.get(key)?.path, description, feedPosts: tag.posts }));
  }
}

function createArchiveNavigation(monthsData, currentMonth, language) {

  const allMonths = [];
  Object.entries(monthsData).forEach(([year, months]) => {
    Object.keys(months).forEach(month => {
      allMonths.push({
        year: parseInt(year),
        month: parseInt(month),
        key: `${year}-${month}`
      });
    });
  });


  allMonths.sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.month - a.month;
  });

  const [currentYear, currentMonthStr] = currentMonth.split('-');
  const currentIndex = allMonths.findIndex(m => 
    m.year === parseInt(currentYear) && 
    m.month === parseInt(currentMonthStr)
  );

  if (currentIndex === -1) return '';

  const prevMonth = currentIndex < allMonths.length - 1 ? allMonths[currentIndex + 1] : null;
  const nextMonth = currentIndex > 0 ? allMonths[currentIndex - 1] : null;

  const getMonthTitle = (item) => {
    const monthName = postsConfig.monthNames[language === 'uk' ? 'uk' : 'en'][item.month - 1];
    return `${monthName} ${item.year}`;
  };

  const basePath = language === 'uk' ? '/ua/' : '/';
  const lang = language === 'uk' ? 'uk' : 'en';

  return `
    <div class="archive-nav">
      <div class="nav-prev">
        ${prevMonth ? 
          `<a href="${basePath}${prevMonth.key}/" class="prev" title="${getMonthTitle(prevMonth)}">
            ← ${siteConfig.ui[lang].previous}
          </a>` : 
          ''
        }
      </div>
      <div class="nav-current">
        <h1>${getMonthTitle({year: parseInt(currentYear), month: parseInt(currentMonthStr)})}</h1>
      </div>
      <div class="nav-next">
        ${nextMonth ? 
          `<a href="${basePath}${nextMonth.key}/" class="next" title="${getMonthTitle(nextMonth)}">
            ${siteConfig.ui[lang].next} →
          </a>` : 
          ''
        }
      </div>
    </div>
  `;
}

function getMonthName(month, language) {
  const monthIndex = parseInt(month) - 1;
  return postsConfig.monthNames[language === 'uk' ? 'uk' : 'en'][monthIndex];
}

function createBlogContent(posts, language) {
  const recentPosts = posts.slice(0, postsConfig.recentPostsCount);
  const lang = language === 'uk' ? 'uk' : 'en';
  
  return `
    <div class="site-description-wrapper">
      <div class="site-description">
        ${siteConfig.siteDescriptions[lang]}
      </div>
    </div>
    <div class="container" style="grid-template-columns: 1fr">
      <div class="posts">
        ${recentPosts.map(post => {
          const relativePath = post.path;
          const fullPath = `${siteUrl}${relativePath.substring(1)}`;
          return `
          <div class="post-wrapper">
            <div class="post" data-title="${post.title.date}" data-time="${post.title.time}" data-date="${post.date}" data-post-url="${fullPath}">
              ${post.content}
                ${createCommentsLink(post, language, relativePath)}
            </div>
          </div>
          `;
        }).join('\n')}
      </div>
    </div>
  `;
}

function generateArchiveMenu(posts, language, currentMonth = '') {
  const groupedByYear = groupPostsByYearAndMonth(posts);
  const years = Object.keys(groupedByYear).sort().reverse();
  const basePath = language === 'uk' ? '/ua/' : '/';

  return `
    <div class="menu-archive">
      ${years.map((year, index) => {
        const isCollapsible = year === '2024' || year === '2025' || index > 0;
        const isCurrentMonthInYear = currentMonth.startsWith(`${year}-`);
        const monthsHtml = `
          <div class="menu-archive-months">
            ${Object.keys(groupedByYear[year])
              .sort().reverse()
              .map(month => {
                const monthKey = `${year}-${month}`;
                const isActive = monthKey === currentMonth;
                return `
                  <a href="${basePath}${monthKey}/" 
                     class="menu-archive-month${isActive ? ' active' : ''}" 
                     title="${getMonthName(month, language)}">
                    ${month}
                  </a>
                `;
              }).join('')}
          </div>
        `;

        if (isCollapsible) {
          const isOpen = isCurrentMonthInYear ? ' open' : '';
          return `
            <details class="menu-archive-year"${isOpen}>
              <summary class="menu-archive-summary">
                <h4>${year}</h4>
                <span class="toggle-icon">▸</span>
              </summary>
              ${monthsHtml}
            </details>
          `;
        } else {
          return `
            <div class="menu-archive-year">
              <h4>${year}</h4>
              ${monthsHtml}
            </div>
          `;
        }
      }).join('\n')}
    </div>
  `;
}

function generateMenu(activeMenu, posts = [], currentMonth = '') {

  const activeItem = menuItems.find(item => item.id === activeMenu) || menuItems[0];
  const language = activeItem.lang || 'en';


  return `
    <div class="menu-wrapper">
      <button class="burger-menu" aria-label="Toggle menu">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path fill="currentColor" d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>  
    </div>
    <div class="nav">
      <div class="site-title">
        <a href="/">Code With LLM</a>
      </div>
      <div class="menu">
        <div class="discovery-links">
          <a href="${language === 'uk' ? '/ua' : ''}/search/">${language === 'uk' ? 'Пошук' : 'Search'}</a>
          <a href="${language === 'uk' ? '/ua' : ''}/tags/">${language === 'uk' ? 'Теми' : 'Topics'}</a>
          <a href="${language === 'uk' ? '/ua' : ''}/popular/">${language === 'uk' ? 'Популярне' : 'Popular'}</a>
        </div>
        ${menuItems.map(item => {
          const isActive = activeMenu === item.id;
          const itemHtml = `
            <span style="display: flex; align-items: center;">
              <a href="${item.path}" 
                 class="${isActive ? 'active' : ''}">
                ${item.text}
              </a>
              ${(item.id === 'index' || item.id === 'ukr') ? `<a href="/${item.id === 'ukr' ? 'ua/' : ''}feed.xml" 
                   class="rss-link" 
                   data-subscribe="rss"
                   title="RSS Feed"
                   target="_blank">
                  <svg viewBox="0 0 8 8" width="12" height="12">
                    <circle cx="2" cy="6" r="1" fill="currentColor"/>
                    <path d="m 1,4 a 3,3 0 0 1 3,3 h 1 a 4,4 0 0 0 -4,-4 z" fill="currentColor"/>
                    <path d="m 1,2 a 5,5 0 0 1 5,5 h 1 a 6,6 0 0 0 -6,-6 z" fill="currentColor"/>
                  </svg>
                </a>` : ''}
            </span>
          `;

          if (isActive && item.showArchive && posts.length > 0) {
            return itemHtml + generateArchiveMenu(posts, language, currentMonth);
          }
          return itemHtml;
        }).join('\n')}
      </div>
      <div class="copyright"><a href="https://danvoronov.com">© Dan Voronov</a></div>
    </div>
    <div>    
      <a href="${githubConfig.repoUrl}" 
         class="github-stars" 
         target="_blank">
        <svg height="16" viewBox="0 0 16 16" width="16">
          <path fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
        </svg>
        <span>CodeWithLLM-Updates</span>
        <div class="divider"></div>
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/>
        </svg>
        <span id="github-star-count">-</span>
      </a>   
    </div>
    <script>
      fetch('${githubConfig.apiUrl}')
        .then(response => response.json())
        .then(data => {
          document.getElementById('github-star-count').textContent = data.stargazers_count;
        })
        .catch(console.error);

      // Мобильное меню
      document.addEventListener('DOMContentLoaded', function() {
        const burger = document.querySelector('.burger-menu');
        const nav = document.querySelector('.nav');
        const body = document.body;
        
        burger.addEventListener('click', function() {
          nav.classList.toggle('nav-open');
          burger.classList.toggle('open');
          body.classList.toggle('menu-open');
        });
      });
    </script>`;
}

function createPage(title, content, activeMenu, posts = [], currentMonth = '', preGeneratedMenu = '', options = {}) {
  if (options.feedPosts) {
    const language = activeMenu === 'ukr' ? 'uk' : 'en';
    fs.writeFileSync(path.join(publicDir, options.path, 'feed.xml'),
      generateRssFeed(options.feedPosts, language, { ...options, title }));
  }
  return `
  <!DOCTYPE html>
<html lang="${activeMenu === 'ukr' ? 'uk' : 'en'}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    ${metadata(title, activeMenu, options)}
    
    <!-- RSS фиды -->
    ${options.feedPosts ? `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(title)}" href="${options.path}feed.xml">` : ''}
    <link rel="alternate" type="application/rss+xml" title="Code With LLM Updates" href="/feed.xml" />
    <link rel="alternate" type="application/rss+xml" title="Як краще створювати код за допомогою LLM" href="/ua/feed.xml" />
    
    <!-- Стили -->
    <link rel="stylesheet" href="/css/styles.css">
  
    <!-- Добавляем favicon -->
    <link rel="icon" type="image/png" href="/img/favicon.png">
    
    <!-- Подключаем lite-yt-embed -->
    <link rel="stylesheet" href="/css/lite-yt-embed.css" />
    <script src="/js/lite-yt-embed.js"></script>
    ${siteConfig.analytics}
    <script defer src="/js/analytics.js"></script>
  </head>
  <body>
    <div class="wrapper">
    ${preGeneratedMenu || generateMenu(activeMenu, posts, currentMonth)}
      ${(activeMenu === 'index' || activeMenu === 'ukr') && posts.length > 1 ? createFilterInput(activeMenu === 'ukr' ? 'uk' : 'en') : ''}
      ${content}
    </div>
  </body>
  </html>`;
}


function createToolsContent(content) {
  return createSimpleContent(`
    <h1 class="post-headline">AI coding tools and agents</h1>
    <p class="directory-links"><a href="/tools/alternatives/">Alternatives</a> · <a href="/guides/pricing/">Pricing</a> · <a href="/guides/">Guides</a></p>
    <form id="tools-filter" role="search" hidden>
      <input type="search" name="query" aria-label="Search tools" placeholder="Search tools and descriptions">
      <select name="category" aria-label="Category">
        <option value="">All categories</option>
      </select>
      <select name="status" aria-label="Project status">
        <option value="">All statuses</option>
        <option value="listed">Main listings</option>
        <option value="archive">Closed or unmaintained</option>
      </select>
      <button type="reset">Reset</button>
      <output aria-live="polite"></output>
    </form>
    <div id="tools-catalog">${content}</div>
    <script src="/js/tools.js" defer></script>
  `);
}

function createSimpleContent(content) {
  return `
    <div class="static-container">
      <div class="static-content-wrapper">
        <div class="static-content">
          ${content}
        </div>
      </div>
    </div>`;
}

function prepareContentForRss(content, language) {
  // Заменяем относительные URL на абсолютные
  let processedContent = content;
  
  // Обрабатываем изображения
  processedContent = processedContent.replace(/src="\/img\//g, `src="${siteUrl}img/`);
  processedContent = processedContent.replace(/src="img\//g, `src="${siteUrl}img/`);
  processedContent = processedContent.replace(/src="\/audio\//g, `src="${siteUrl}audio/`);
  processedContent = processedContent.replace(/src="audio\//g, `src="${siteUrl}audio/`);
  
  // Обрабатываем ссылки, но не трогаем абсолютные URL
  processedContent = processedContent.replace(/href="\/(?!(http|https):\/\/)/g, `href="${siteUrl}`);
  
  // Заменяем lite-youtube на обычные ссылки на YouTube
  const liteYoutubeRegex = /<lite-youtube[^>]*videoid="([^"]+)"[^>]*>.*?<\/lite-youtube>/g;
  processedContent = processedContent.replace(liteYoutubeRegex, (match, videoId) => {
    const text = language === 'uk' ? 'Відео на YouTube' : 'Video on YouTube';
    return `<p><a href="https://www.youtube.com/watch?v=${videoId}">${text}: https://www.youtube.com/watch?v=${videoId}</a></p>`;
  });
  
  // Обрабатываем другие относительные пути в атрибутах
  const attributesWithPaths = ['src', 'href', 'poster', 'data-src'];
  attributesWithPaths.forEach(attr => {
    const regex = new RegExp(`${attr}="/((?!${siteUrl.replace(/https?:\/\//g, '')})([^"]*))`, 'g');
    processedContent = processedContent.replace(regex, `${attr}="${siteUrl}$1`);
  });
  
  return processedContent;
}

function generateRssFeed(posts, language, options = {}) {
  const lang = language === 'uk' ? 'uk' : 'en';
  const pageUrl = new URL(options.path || (lang === 'uk' ? '/ua/' : '/'), siteUrl).href;
  const feedUrl = pageUrl + 'feed.xml';
  const siteTitle = options.title ? options.title + ' · CodeWithLLM' :
    (lang === 'uk' ? 'Як краще створювати код за допомогою LLM' : 'Code With LLM Updates');
  const siteDescription = options.description || siteConfig.descriptions[lang === 'uk' ? 'ukr' : 'index'];

  const items = posts.slice(0, 20).map(post => {
    const postUrl = new URL(post.path, siteUrl).href;
    
    // Обрабатываем контент для RSS
    const rssContent = prepareContentForRss(post.html, language).replaceAll(']]>', ']]]]><![CDATA[>');

    return `
      <item>
        <title>${escapeHtml(post.headline)}</title>
        <link>${postUrl}</link>
        <guid isPermaLink="true">${postUrl}</guid>
        <description><![CDATA[${rssContent}]]></description>
        <pubDate>${new Date(post.published || post.date).toUTCString()}</pubDate>
      </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(siteTitle)}</title>
    <link>${pageUrl}</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
    <description>${escapeHtml(siteDescription)}</description>
    <language>${lang}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`;
}

async function compile() {
  try {
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir);
    }

    await removeDirectoryContentsWithRetry(publicDir);
    fs.copyFileSync('template/404.html', path.join(publicDir, '404.html'));

    const imgDir = path.join(publicDir, 'img');
    const audioDir = path.join(publicDir, 'audio');
    if (!fs.existsSync(imgDir)) {
      fs.mkdirSync(imgDir);
    }
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir);
    }

    // Копируем favicon
    const faviconPngPath = path.join('.', 'template', 'favicon.png');
    const faviconIcoPath = path.join('.', 'template', 'favicon.ico');
    
    if (fs.existsSync(faviconPngPath)) {
      fs.copyFileSync(faviconPngPath, path.join(imgDir, 'favicon.png'));
    } else {
      console.warn('⚠️ favicon.png не найден в папке favicon');
    }

    if (fs.existsSync(faviconIcoPath)) {
      fs.copyFileSync(faviconIcoPath, path.join(publicDir, 'favicon.ico')); 
    } else {
      console.warn('⚠️ favicon.ico не найден в папке favicon');
    }

    // Копируем файлы для lite-yt-embed и стили
    const cssDir = path.join(publicDir, 'css');
    const jsDir = path.join(publicDir, 'js');
    if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir);
    if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir);
    fs.copyFileSync('template/tools.js', path.join(jsDir, 'tools.js'));
    fs.copyFileSync('template/analytics.js', path.join(jsDir, 'analytics.js'));
    fs.copyFileSync('template/search.js', path.join(jsDir, 'search.js'));

    const liteYtCssPath = path.join('.', 'template', 'lite-yt-embed.css');
    const liteYtJsPath = path.join('.', 'template', 'lite-yt-embed.js');
    const stylesCssPath = path.join('.', 'template', 'styles.css');
    
    if (fs.existsSync(liteYtCssPath)) {
      fs.copyFileSync(liteYtCssPath, path.join(cssDir, 'lite-yt-embed.css'));
    } else {
      console.warn('⚠️ lite-yt-embed.css не найден в папке template');
    }

    if (fs.existsSync(liteYtJsPath)) {
      fs.copyFileSync(liteYtJsPath, path.join(jsDir, 'lite-yt-embed.js'));
    } else {
      console.warn('⚠️ lite-yt-embed.js не найден в папке template');
    }

    if (fs.existsSync(stylesCssPath)) {
      fs.copyFileSync(stylesCssPath, path.join(cssDir, 'styles.css'));
    } else {
      console.warn('⚠️ styles.css не найден в папке template');
    }

    // Копируем изображения и аудио
    for (const lang of Object.values(posts_source)) {
      lang.forEach(({path: yearDir}) => {
        const yearPath = path.join('..', yearDir);
        copyImages(yearPath, imgDir);
        copyAudio(yearPath, audioDir);
      });
    }

    // Обрабатываем посты
    const engPosts = processLanguagePosts(posts_source.eng);
    const ukrPosts = processLanguagePosts(posts_source.ukr);
    setPaths(engPosts, 'en');
    setPaths(ukrPosts, 'uk');
    pairTranslations(engPosts, ukrPosts);
    const engTags = preparePosts(engPosts, 'en');
    const ukrTags = preparePosts(ukrPosts, 'uk');
    const makeCover = coverRenderer(publicDir);
    for (const post of engPosts) post.cover = makeCover(post, 'en');
    for (const post of ukrPosts) post.cover = makeCover(post, 'uk');
    const catalog = buildCatalog(fs.readFileSync('../Tools.md', 'utf8'), { en: engPosts, uk: ukrPosts });
    const popularity = await loadPopularity();

    // Группируем посты по годам и месяцам
    const engGrouped = groupPostsByYearAndMonth(engPosts);
    const ukrGrouped = groupPostsByYearAndMonth(ukrPosts);

    // Предварительно генерируем меню для всех страниц
    const menus = {};
    menuItems.forEach(item => {
      menus[item.id] = generateMenu(item.id, item.showArchive ? (item.id === 'ukr' ? ukrPosts : engPosts) : []);
    });

    // Создаем функцию для создания страницы с правильным меню
    createPageWithMenu = (title, content, activeMenu, posts = [], options = {}) => {
      return createPage(title, content, activeMenu, posts, '', menus[activeMenu] || menus['index'], options);
    };
    writeTagArchives(engTags, ukrTags, 'en');
    writeTagArchives(ukrTags, engTags, 'uk');
    for (const [language, posts, tags] of [['en', engPosts, engTags], ['uk', ukrPosts, ukrTags]]) {
      writeDiscovery(publicDir, language, posts, tags, catalog.tools, popularity, makeCover, (title, content, options) =>
        createPageWithMenu(title, createSimpleContent(content), language === 'uk' ? 'ukr' : 'index', [], options));
    }

    // Создаем архивные страницы для английской версии
    Object.entries(engGrouped).forEach(([year, months]) => {
      if (posts_source.eng.some(y => y.year === parseInt(year))) {
        Object.entries(months).forEach(([month, posts]) => {
          if (posts.length > 0) {
            const monthKey = `${year}-${month}`;
            const monthDir = path.join(publicDir, monthKey);
            
            if (!fs.existsSync(monthDir)) {
              fs.mkdirSync(monthDir, { recursive: true });
            }

            fs.writeFileSync(
              path.join(monthDir, 'index.html'),
              createMonthArchivePage(posts, month, year, 'en', engGrouped, monthKey, engPosts, ukrGrouped)
            );

            // Создаем индивидуальные страницы постов
            posts.forEach(post => {
              const postDir = path.join(monthDir, post.slug);
              if (!fs.existsSync(postDir)) fs.mkdirSync(postDir, {recursive: true});
              fs.writeFileSync(
                path.join(postDir, 'index.html'), 
                createPostPage(post, 'en')
              );
            });
          }
        });
      }
    });

    // Создаем архивные страницы для украинской версии
    Object.entries(ukrGrouped).forEach(([year, months]) => {
      if (posts_source.ukr.some(y => y.year === parseInt(year))) {
        Object.entries(months).forEach(([month, posts]) => {
          if (posts.length > 0) {
            const monthKey = `${year}-${month}`;
            const monthDir = path.join(publicDir, 'ua', monthKey);
            
            if (!fs.existsSync(monthDir)) {
              fs.mkdirSync(monthDir, { recursive: true });
            }

            fs.writeFileSync(
              path.join(monthDir, 'index.html'),
              createMonthArchivePage(posts, month, year, 'uk', ukrGrouped, monthKey, ukrPosts, engGrouped)
            );

            // Создаем индивидуальные страницы постов
            posts.forEach(post => {
              const postDir = path.join(monthDir, post.slug);
              if (!fs.existsSync(postDir)) fs.mkdirSync(postDir, {recursive: true});
              fs.writeFileSync(
                path.join(postDir, 'index.html'), 
                createPostPage(post, 'uk')
              );
            });
          }
        });
      }
    });

    // Читаем README
    const about = mdToHtml(fs.readFileSync('../README.md', 'utf8'));

    // Создаем необходимые директории
    const dirs = ['ua', 'tools', 'about'].map(dir => path.join(publicDir, dir));
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });

    // Сохраняем основные страницы
    fs.writeFileSync(
      path.join(publicDir, 'index.html'), 
      createPageWithMenu('Updates - CodeWithLLM', createBlogContent(engPosts, 'en'), 'index', engPosts)
    );
    
    fs.writeFileSync(
      path.join(publicDir, 'ua/index.html'), 
      createPageWithMenu('Як краще створювати код за допомогою LLM', createBlogContent(ukrPosts, 'uk'), 'ukr', ukrPosts)
    );
    
    fs.writeFileSync(
      path.join(publicDir, 'tools/index.html'), 
      createPageWithMenu('AI Coding Tools, Agents, IDEs and Extensions', createToolsContent(catalog.html), 'tools', [], {
        description: 'Find AI coding tools by category and project status. Browse CLI agents, IDEs, editor extensions, code review tools and web app builders.'
      })
    );
    
    fs.writeFileSync(
      path.join(publicDir, 'about/index.html'), 
      createPageWithMenu('About - CodeWithLLM', createSimpleContent(about), 'about')
    );

    // Генерируем RSS-фиды
    fs.writeFileSync(
      path.join(publicDir, 'feed.xml'),
      generateRssFeed(engPosts, 'en')
    );

    fs.writeFileSync(
      path.join(publicDir, 'ua', 'feed.xml'),
      generateRssFeed(ukrPosts, 'uk')
    );
    writeSitemap(publicDir);

  } catch (error) {
    console.error('Ошибка при компиляции:', error);
    process.exit(1);
  }
}

// Запускаем компиляцию
compile().catch(error => {
  console.error('Критическая ошибка:', error);
  process.exit(1);
});
