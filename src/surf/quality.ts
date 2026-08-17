export function qualityLabel(score: number) {
  if (score >= 90) return 'Perfect session';
  if (score >= 81) return 'Epic!';
  if (score >= 71) return 'Pumping';
  if (score >= 60) return 'Good';
  if (score >= 41) return 'Doable';
  if (score >= 21) return 'Bad';
  return 'Avoid';
}

export function qualityStars(score: number) {
  if (score >= 90) return '★★★★★';
  if (score >= 81) return '★★★★½';
  if (score >= 71) return '★★★★☆';
  if (score >= 60) return '★★★☆☆';
  if (score >= 41) return '★★½☆☆';
  if (score >= 21) return '★★☆☆☆';
  return '★☆☆☆☆';
}

export function qualityTone(score: number) {
  if (score >= 90) return 'rating-purple';
  if (score >= 60) return 'rating-green';
  if (score >= 41) return 'rating-yellow';
  return 'rating-red';
}
