const username = import.meta.env.VITE_GITHUB_USERNAME || 'nwang10';

export interface LatestCommit {
  repo: string;
  message: string;
  timestamp: string;
  url: string;
}

const get = async (path: string) => {
  const response = await fetch(`https://api.github.com${path}`);
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return response.json();
};

/** The newest commit in the most recently pushed public repo. */
export const fetchLatestCommit = async (): Promise<LatestCommit> => {
  const [repo] = await get(`/users/${username}/repos?sort=pushed&per_page=1`);
  const [latest] = await get(`/repos/${repo.full_name}/commits?per_page=1`);
  return {
    repo: repo.name,
    message: latest.commit.message.split('\n')[0],
    timestamp: latest.commit.author.date,
    url: latest.html_url
  };
};
