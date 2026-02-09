import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';

const FamilyTree = ({ userData }) => {
  const svgRef = useRef(null);
  const [viewTransform, setViewTransform] = useState({ x: 0, y: 0, k: 1 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Update dimensions when component mounts
    setDimensions({
      width: window.innerWidth,
      height: window.innerHeight
    });

    // Handle window resize
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!userData || !dimensions.width) return;

    // Clear previous SVG content
    d3.select(svgRef.current).selectAll('*').remove();

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', dimensions.width)
      .attr('height', dimensions.height);

    // Add glass background
    svg.append('rect')
      .attr('width', dimensions.width)
      .attr('height', dimensions.height)
      .attr('fill', 'rgba(255, 255, 255, 0.1)')
      .attr('class', 'backdrop-blur-md');

    // Create a group for all elements to enable zoom/pan
    const g = svg.append('g')
      .attr('transform', `translate(${viewTransform.x}, ${viewTransform.y}) scale(${viewTransform.k})`);

    // Create data structure for force simulation
    const nodes = [
      { id: userData.currentUser.id, name: userData.currentUser.name, image: userData.currentUser.image, type: 'self' },
      ...userData.familyMembers.map(member => ({
        id: member.id,
        name: member.name,
        image: member.image,
        type: member.relation
      }))
    ];

    // Create links between nodes
    const links = userData.familyMembers.map(member => ({
      source: member.relation === 'parent' ? member.id : userData.currentUser.id,
      target: member.relation === 'parent' ? userData.currentUser.id : member.id
    }));

    // Create force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
      .force('link', d3.forceLink(links).id(d => d.id).distance(150))
      .force('collide', d3.forceCollide().radius(60));

    // Draw links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.8)
      .attr('stroke-width', 2);

    // Create node groups
    const node = g.append('g')
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    // Add circles for nodes
    node.append('circle')
      .attr('r', d => d.type === 'self' ? 40 : 30)
      .attr('fill', d => {
        if (d.type === 'self') return '#4f46e5';
        if (d.type === 'parent') return '#06b6d4';
        if (d.type === 'child') return '#8b5cf6';
        return '#94a3b8';
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Add clipPath for images
    node.append('clipPath')
      .attr('id', d => `clip-${d.id}`)
      .append('circle')
      .attr('r', d => d.type === 'self' ? 35 : 25);

    // Add profile images
    node.append('image')
      .attr('xlink:href', d => d.image)
      .attr('clip-path', d => `url(#clip-${d.id})`)
      .attr('x', d => d.type === 'self' ? -35 : -25)
      .attr('y', d => d.type === 'self' ? -35 : -25)
      .attr('width', d => d.type === 'self' ? 70 : 50)
      .attr('height', d => d.type === 'self' ? 70 : 50)
      .on('error', function() {
        // Handle image loading errors
        d3.select(this.parentNode)
          .select('circle')
          .attr('fill', '#64748b');
      });

    // Add name labels
    node.append('text')
      .attr('dy', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#1e293b')
      .attr('stroke', '#fff')
      .attr('stroke-width', 0.5)
      .attr('paint-order', 'stroke')
      .text(d => d.name);

    // Update force simulation on tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      node
        .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Zoom functionality
    const zoom = d3.zoom()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setViewTransform({ x: event.transform.x, y: event.transform.y, k: event.transform.k });
      });

    svg.call(zoom);

    // Drag functions
    function dragstarted(event) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Initial zoom to fit
    svg.call(zoom.transform, d3.zoomIdentity
      .translate(dimensions.width / 2, dimensions.height / 2)
      .scale(1)
      .translate(-dimensions.width / 2, -dimensions.height / 2));

  }, [userData, dimensions, viewTransform]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-50/30 to-indigo-100/30 backdrop-blur-sm"></div>
      <svg ref={svgRef} className="absolute top-0 left-0 w-full h-full cursor-move"></svg>
      <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm p-4 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-indigo-800">My Family Tree</h1>
        <p className="text-gray-600">Drag to explore, scroll to zoom</p>
      </div>
    </div>
  );
};

export default FamilyTree;