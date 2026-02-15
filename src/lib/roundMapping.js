/**
 * Round mapping engine. Generates dynamic round flow based on company size + skills.
 * No external APIs.
 */

function hasCategory(byCat, ...cats) {
  return cats.some((c) => byCat[c]?.length > 0)
}

function hasDSA(byCat) {
  return hasCategory(byCat, 'Core CS') || (byCat['Core CS'] || []).some((s) =>
    /DSA|Data Structures|Algorithms/i.test(s)
  )
}

function hasWeb(byCat) {
  return hasCategory(byCat, 'Web')
}

function hasCloudDevOps(byCat) {
  return hasCategory(byCat, 'Cloud/DevOps')
}

export function buildRoundMapping(companySize, extractedSkills) {
  const byCat = extractedSkills?.byCategory || {}
  const dsa = hasDSA(byCat)
  const web = hasWeb(byCat)
  const cloud = hasCloudDevOps(byCat)
  const hasAnyTech = dsa || web || cloud

  const rounds = []

  if (companySize === 'enterprise') {
    if (dsa) {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Online Test (DSA + Aptitude)',
          whyMatters: 'Screens for algorithmic thinking and basic aptitude. Strong DSA fundamentals are essential to clear this filter.',
        },
        {
          round: 'Round 2',
          title: 'Technical (DSA + Core CS)',
          whyMatters: 'In-depth assessment of data structures, algorithms, and core CS. Expect coding on shared editor and complexity discussion.',
        },
        {
          round: 'Round 3',
          title: 'Tech + Projects',
          whyMatters: 'Project deep-dive and system design basics. Prepare STAR stories and be ready to walk through your code.',
        },
        {
          round: 'Round 4',
          title: 'HR / Behavioral',
          whyMatters: 'Culture fit and behavioral assessment. Prepare "Tell me about yourself" and why company/role questions.',
        }
      )
    } else if (web || cloud) {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Online Test (Aptitude + Coding)',
          whyMatters: 'Basic coding and logical reasoning. Tests problem-solving ability.',
        },
        {
          round: 'Round 2',
          title: 'Technical (Stack + Fundamentals)',
          whyMatters: 'Assesses your stack knowledge and core fundamentals. Be ready for live coding.',
        },
        {
          round: 'Round 3',
          title: 'Projects + System Discussion',
          whyMatters: 'Deep dive into projects and system design. Discuss trade-offs and scalability.',
        },
        {
          round: 'Round 4',
          title: 'HR / Behavioral',
          whyMatters: 'Final culture fit and behavioral round. Share your motivation and expectations.',
        }
      )
    } else {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Online Test (Aptitude)',
          whyMatters: 'Quantitative and logical reasoning. Standard aptitude filter.',
        },
        {
          round: 'Round 2',
          title: 'Technical Interview',
          whyMatters: 'Core fundamentals and basic coding. Be ready to explain concepts clearly.',
        },
        {
          round: 'Round 3',
          title: 'HR / Behavioral',
          whyMatters: 'Culture fit and behavioral assessment. Prepare your stories and questions.',
        }
      )
    }
  } else if (companySize === 'mid-size') {
    if (dsa && web) {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Coding + Aptitude',
          whyMatters: 'Practical coding and logic. Balances DSA with problem-solving.',
        },
        {
          round: 'Round 2',
          title: 'Technical (DSA + Stack)',
          whyMatters: 'DSA and web stack depth. Expect hands-on coding and architecture questions.',
        },
        {
          round: 'Round 3',
          title: 'Projects + Culture Fit',
          whyMatters: 'Project discussion and team fit. Show ownership and collaboration.',
        }
      )
    } else if (web || cloud) {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Practical Coding',
          whyMatters: 'Live coding on your stack. Focus on clean, working code.',
        },
        {
          round: 'Round 2',
          title: 'System Discussion',
          whyMatters: 'Architecture and design. Discuss scaling, APIs, and trade-offs.',
        },
        {
          round: 'Round 3',
          title: 'Culture Fit',
          whyMatters: 'Team fit and values alignment. Be genuine and ask good questions.',
        }
      )
    } else {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Technical + Aptitude',
          whyMatters: 'Core fundamentals and problem-solving. Standard tech filter.',
        },
        {
          round: 'Round 2',
          title: 'Projects + HR',
          whyMatters: 'Project discussion and behavioral. Combine tech depth with fit.',
        }
      )
    }
  } else {
    // startup
    if (web || cloud) {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Practical Coding',
          whyMatters: 'Hands-on coding relevant to the role. Show you can build and ship.',
        },
        {
          round: 'Round 2',
          title: 'System Discussion',
          whyMatters: 'Architecture and design choices. Discuss how you think about systems.',
        },
        {
          round: 'Round 3',
          title: 'Culture Fit',
          whyMatters: 'Team fit and ownership. Startups value speed and adaptability.',
        }
      )
    } else if (dsa) {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Coding Round',
          whyMatters: 'Problem-solving and DSA. Focus on correct, efficient solutions.',
        },
        {
          round: 'Round 2',
          title: 'Technical + Projects',
          whyMatters: 'Core CS and project deep-dive. Combine fundamentals with experience.',
        },
        {
          round: 'Round 3',
          title: 'Culture Fit',
          whyMatters: 'Team fit and growth mindset. Show enthusiasm and curiosity.',
        }
      )
    } else {
      rounds.push(
        {
          round: 'Round 1',
          title: 'Technical Interview',
          whyMatters: 'Core concepts and basic coding. Demonstrate fundamentals.',
        },
        {
          round: 'Round 2',
          title: 'Culture Fit',
          whyMatters: 'Values alignment and team fit. Be authentic and engaged.',
        }
      )
    }
  }

  return rounds
}
